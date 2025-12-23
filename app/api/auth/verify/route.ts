// Swagger documentation for this endpoint
export const swagger = {
  openapi: "3.0.0",
  info: {
    title: "Verify OTP and Issue Tokens",
    version: "1.0.0"
  },
  paths: {
    "/api/auth/verify": {
      post: {
        tags: ["Auth"],
        summary: "Verify OTP and issue tokens",
        requestBody: {
          content: {
            "application/json": {
              schema: { "$ref": "#/components/schemas/VerifyOtp" },
              example: { countryCode: "+91", mobile: "9039418742", otp: "1234" }
            }
          }
        },
        responses: {
          "200": {
            description: "Tokens issued",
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
      VerifyOtp: {
        type: "object",
        properties: {
          countryCode: { type: "string" },
          mobile: { type: "string" },
          otp: { type: "string", minLength: 4, maxLength: 4 }
        },
        required: ["countryCode", "mobile", "otp"]
      }
    }
  }
};
import { NextResponse } from 'next/server';
import { connectToDB } from '../../../../lib/mongoose';
import User from '../../../../models/User';
import { verifyOtpSchema } from '../validator/schemas';
import { signAccessToken, signRefreshToken } from '../../../../lib/jwt';

export async function POST(req: Request) {
  try {
    await connectToDB();
    const body = await req.json();
    const parse = verifyOtpSchema.safeParse(body);
    if (!parse.success) {
      return NextResponse.json({
        data: {
          status: false,
          message: 'Validation error',
          errors: parse.error.errors
        }
      }, { status: 400 });
    }
  
    const { countryCode, mobile, otp } = parse.data;
    const user = await User.findOne({ countryCode, mobile });
    if (!user) {
      console.log('DEBUG: User not found', { countryCode, mobile });
      return NextResponse.json({
        data: {
          status: false,
          message: 'User not found'
        }
      }, { status: 404 });
    }
    console.log('DEBUG: User found', { otpFromUser: otp, userOtp: user.otp, userOtpExpiresAt: user.otpExpiresAt, now: new Date() });
    if (!user.otp || !user.otpExpiresAt || user.otp !== otp) {
      console.log('DEBUG: OTP mismatch or missing', { userOtp: user.otp, userOtpExpiresAt: user.otpExpiresAt, otpFromUser: otp });
      return NextResponse.json({
        data: {
          status: false,
          message: 'Invalid or expired OTP'
        }
      }, { status: 400 });
    }
    if (user.otpExpiresAt < new Date()) {
      console.log('DEBUG: OTP expired', { userOtpExpiresAt: user.otpExpiresAt, now: new Date() });
      return NextResponse.json({
        data: {
          status: false,
          message: 'OTP expired'
        }
      }, { status: 400 });
    }
    user.otp = '';
    user.otpExpiresAt = null;
    user.isVerified = true;
    const access = signAccessToken({ sub: user._id.toString(), mobile });
    const refresh = signRefreshToken({ sub: user._id.toString() });
    user.refreshToken = refresh;
    await user.save();
  
    const aadharEntered = Boolean(user.aadhar && user.aadhar.length > 0);
    const profileCompleted = Boolean(user.username && user.email && user.bio && user.profileImage);
    return NextResponse.json({
      data: {
        status: true,
        message: 'OTP verified',
        accessToken: access,
        refreshToken: refresh,
        userId: user._id?.toString?.() ?? user._id,
        aadharEntered,
        profileCompleted
      }
    });
  } catch (error) {
    console.log('Error in verify OTP:', error);
    return NextResponse.json({ data: { status: false, message: 'Server error' } }, { status: 500 });
  }
}

