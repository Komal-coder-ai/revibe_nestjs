// Swagger documentation for this endpoint
export const swagger = {
  openapi: "3.0.0",
  info: {
    title: "Resend OTP",
    version: "1.0.0"
  },
  paths: {
    "/api/auth/resend": {
      post: {
        tags: ["Auth"],
        summary: "Resend OTP",
        requestBody: {
          content: {
            "application/json": {
              schema: { "$ref": "#/components/schemas/StartOtp" },
              example: { countryCode: "+91", mobile: "9039418742" }
            }
          }
        },
        responses: {
          "200": {
            description: "OTP resent",
            content: {
              "application/json": {}
            }
          }
        }
      }
    }
  },
  components: {
    schemas: {
      StartOtp: {
        type: "object",
        properties: {
          countryCode: { type: "string" },
          mobile: { type: "string" }
        },
        required: ["countryCode", "mobile"]
      }
    }
  }
};
import { NextResponse } from 'next/server';
import { connectToDB } from '../../../../lib/mongoose';
// import Otp from '../../../../models/Otp';
import User from '../../../../models/User';
import { startOtpSchema } from '../validator/schemas';
import { generateOTP, sendOtpMock } from '../../../../lib/otp';

export async function POST(req: Request) {
  try {
    await connectToDB();
    const body = await req.json();
    const parse = startOtpSchema.safeParse(body);
    if (!parse.success) return NextResponse.json({ data: { status: false, message: 'Validation error', errors: parse.error.errors } }, { status: 400 });
    const { countryCode, mobile } = parse.data;

    let user = await User.findOne({ countryCode, mobile });
    if (!user) {
      return NextResponse.json({ data: { status: false, message: 'User not found' } }, { status: 404 });
    }
    const code = generateOTP();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    user.otp = code;
    user.otpExpiresAt = expiresAt;
    await user.save();
    await sendOtpMock(countryCode, mobile, code);

    return NextResponse.json({
      data: {
        status: true,
        message: 'OTP resent',
        otp: code
      }
    });
  } catch (error) {
    console.log('Error in resend OTP:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
