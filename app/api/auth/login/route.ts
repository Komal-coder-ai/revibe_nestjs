// Swagger documentation for this endpoint
export const swagger = {
  openapi: "3.0.0",
  info: {
    title: "Login (Start OTP Flow)",
    version: "1.0.0"
  },
  paths: {
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Start OTP flow",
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
            description: "OTP sent",
            content: {
              "application/json": {}
            }
          }
        }
      }
    }
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }
    },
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
import User from '../../../../models/User';
// import Otp from '../../../../models/Otp';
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
      // Generate 10-digit hexadecimal referral code
      const referralCode = Array.from({ length: 10 }, () => Math.floor(Math.random() * 16).toString(16)).join('').toUpperCase();
      // Defensive: ensure profileImage is always an array if provided as a string
      let userData: any = { countryCode, mobile, referralCode };
      if (typeof userData.profileImage === 'string') {
        userData.profileImage = [{ imageUrl: userData.profileImage }];
      }
      user = await User.create(userData);
    }

    const code = generateOTP();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    user.otp = code;
    user.otpExpiresAt = expiresAt;
    await user.save();
    console.log('DEBUG: OTP set on user', { userId: user._id, otp: user.otp, otpExpiresAt: user.otpExpiresAt });
    await sendOtpMock(countryCode, mobile, code);

    return NextResponse.json({
      data: {
        status: true,
        message: 'OTP sent',
        otp: code
      }
    });
  } catch (error) {
    console.log('Error in start OTP flow:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
