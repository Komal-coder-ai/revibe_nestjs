// Swagger documentation for this endpoint
export const swagger = {
  openapi: "3.0.0",
  info: {
    title: "Save Aadhar Number",
    version: "1.0.0"
  },
  paths: {
    "/api/auth/aadhar": {
      post: {
        tags: ["Auth"],
        summary: "Save Aadhar number",
        // JWT security removed
        requestBody: {
          content: {
            "application/json": {
              schema: { "$ref": "#/components/schemas/Aadhar" },
              example: { userId: "<user_id>", aadhar: "123456789012" }
            }
          }
        },
        responses: {
          "200": {
            description: "Aadhar saved",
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
      // bearerAuth removed
      type: "http",
      scheme: "bearer",
      bearerFormat: "JWT"
    },
    schemas: {
      Aadhar: {
        type: "object",
        properties: {
          userId: { type: "string" },
          aadhar: { type: "string" }
        },
        required: ["userId", "aadhar"]
      },
      UserProfile: {
        type: "object",
        properties: {
          userId: { type: "string" },
          countryCode: { type: "string" },
          mobile: { type: "string" },
          aadhar: { type: "string" },
          username: { type: "string" },
          email: { type: "string" },
          bio: { type: "string" },
          profileImage: { type: "string" },
          isVerified: { type: "boolean" }
        }
      }
    }
  }
}

import { NextResponse } from 'next/server';
import { connectToDB } from '../../../../lib/mongoose';
import User from '../../../../models/User';
import { aadharSchema } from '../validator/schemas';

export async function POST(req: Request) {
  try {
    await connectToDB();
    const body = await req.json();
    const parse = aadharSchema.safeParse(body);
    if (!parse.success) return NextResponse.json({ data: { status: false, message: 'Validation error', errors: parse.error.errors } }, { status: 400 });
    const { userId, aadhar } = parse.data;

    // Check if aadhar is already used by another user
    const existing = await User.findOne({ aadhar, _id: { $ne: userId } });
    if (existing) {
      return NextResponse.json(
        {
          data:
          {
            status: false,
            message: 'Aadhar already in use'
          }
        }, { status: 400 });
    }

    const user = await User.findByIdAndUpdate(userId, { aadhar }, { new: true });
    if (!user) return NextResponse.json(
      {
        data:
        {
          status: false,
          message: 'User not found'
        }
      }, { status: 404 });

    // Only return aadharEntered and profileCompleted
    const aadharEntered = Boolean(user.aadhar && user.aadhar.length > 0);
    const profileCompleted = Boolean(user.username && user.email && user.bio &&  user.profileImage);
    return NextResponse.json({
      data: {
        status: true,
        message: 'Aadhar saved',
        userId: user._id,
        aadharEntered,
        profileCompleted,
        aadharNo: user.aadhar,
        name: "Rajesh Kumar"
      }
    });
  } catch (error) {
    console.log('Error in save Aadhar:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
