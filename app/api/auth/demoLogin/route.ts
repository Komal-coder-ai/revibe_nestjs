import { NextRequest, NextResponse } from 'next/server';
import User from '../../../../models/User';
import jwt from 'jsonwebtoken';
import { connectToDB } from '../../../../lib/mongoose';

// Demo user config
const DEMO_USER_TYPE = 'demo';

export const swaggerDoc = {
  paths: {
    "/api/auth/demoLogin": {
      post: {
        tags: ["Auth"],
        summary: "Login as demo user",
        description: "Login endpoint for demo user. Accepts deviceId to track device used for demo login.",
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  deviceId: { type: "string", description: "Unique device identifier" }
                }
              },
              example: { deviceId: "abc123-device-id" }
            }
          }
        },
        responses: {
          200: {
            description: "Demo user login successful",
            content: {
              "application/json": {}
            }
          }
        }
      }
    }
  }
};

export async function POST(req: NextRequest) {
  try {
    await connectToDB();
    // Get deviceId from request body and validate
    const body = await req.json();
    const { demoLoginSchema } = await import('../validator/schemas');
    const parse = demoLoginSchema.safeParse(body);
    if (!parse.success) {
      return NextResponse.json({ data: { status: 'error', message: 'deviceId is required', errors: parse.error.errors } }, { status: 400 });
    }
    const { deviceId } = parse.data;
    // Check if a demo user already exists for this deviceId
    let user = await User.findOne({ deviceId, userType: DEMO_USER_TYPE });
    if (!user) {
      const randomNum = Math.floor(100000 + Math.random() * 900000); // 6 digit random
      const demoMobile = `DEMO${randomNum}`;
      const demoUsername = `DemoUser${randomNum}`;
      // Generate 10-digit hexadecimal referral code
      const referralCode = Array.from({ length: 10 }, () => Math.floor(Math.random() * 16).toString(16)).join('').toUpperCase();
      user = await User.create({
        mobile: demoMobile,
        userType: DEMO_USER_TYPE,
        aadhar: '',
        username: demoUsername,
        isVerified: false,
        deviceId,
        referralCode
      });
    }
    // Generate tokens using ACCESS_TOKEN_SECRET for consistency
    const ACCESS_SECRET = process.env.ACCESS_TOKEN_SECRET || 'dev_access_secret';
    const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET || 'dev_refresh_secret';
    const accessToken = jwt.sign({ userId: user._id, userType: DEMO_USER_TYPE }, ACCESS_SECRET, { expiresIn: '1h' });
    const refreshToken = jwt.sign({ userId: user._id, userType: DEMO_USER_TYPE }, REFRESH_SECRET, { expiresIn: '7d' });
    user.refreshToken = refreshToken;
    await user.save();
    return NextResponse.json({
      data: {
        status: true,
        message: 'Demo user login successful',
        userId: user._id,
        accessToken,
        refreshToken,
        userType: DEMO_USER_TYPE,
        deviceId
      }
    });
  } catch (error) {
    console.log('Error in demo login:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
