// Swagger documentation for this endpoint
export const swagger = {
  openapi: "3.0.0",
  info: {
    title: "Complete User Profile",
    version: "1.0.0"
  },
  paths: {
    "/api/auth/completeProfile": {
      post: {
        tags: ["Auth"],
        summary: "Complete user profile",
        requestBody: {
          content: {
            "application/json": {
              schema: { "$ref": "#/components/schemas/CompleteProfile" },
              example: {
                userId: "<user_id>",
                name: "John Doe",
                username: "john",
                email: "john@example.com",
                bio: "Hello!",
                mobile: "9876543210",           
                countryCode: "+91",              
                profileImage: "url",
                referralCode: "REF12345"
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Profile completed",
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
      CompleteProfile: {
        type: "object",
        properties: {
          userId: { type: "string" },
          name: { type: "string" },
          username: { type: "string" },
          email: { type: "string", format: "email" },
          bio: { type: "string" },
          mobile: { type: "string" },         
          countryCode: { type: "string" } ,
          profileImage: { type: "string" },
          referralCode: { type: "string" }
        },
        required: ["userId"]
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
};

import { NextResponse } from 'next/server';
import { connectToDB } from '../../../../lib/mongoose';
import User from '../../../../models/User';
import { completeProfileSchema } from '../validator/schemas';

export async function POST(req: Request) {
  await connectToDB();
  const body = await req.json();
  const parse = completeProfileSchema.safeParse(body);
  if (!parse.success) return NextResponse.json({ data: { status: false, message: 'Validation error', errors: parse.error.errors } }, { status: 400 });
  const { userId, name, username, email, bio, profileImage, mobile, countryCode, referralCode } = parse.data;

  // Validate referralCode if provided
  let referredBy = null;
  if (referralCode) {
    // Find user with this referralCode
    const referrer = await User.findOne({ referralCode });
    if (!referrer) {
      return NextResponse.json({ data: { status: false, message: 'Invalid referral code' } }, { status: 400 });
    }
    referredBy = referrer._id;
  }

  // Check for unique username if provided
  if (username) {
    const existing = await User.findOne({ username, _id: { $ne: userId } });
    if (existing) {
      return NextResponse.json({ data: { status: false, message: 'Username already taken' } }, { status: 409 });
    }
  }

  const update: any = {};
  if (name) update.name = name;
  if (username) update.username = username;
  if (email) update.email = email;
  if (bio) update.bio = bio;
  if (profileImage) update.profileImage = profileImage;
  if (mobile) update.mobile = mobile;
  if (countryCode) update.countryCode = countryCode;
  if (referralCode) update.referralCode = referralCode;
  if (referredBy) update.referredBy = referredBy;

  const user = await User.findByIdAndUpdate(userId, update, { new: true });
  if (!user) return NextResponse.json({ data: { status: false, message: 'User not found' } }, { status: 404 });

  const aadharEntered = Boolean(user.aadhar && user.aadhar.length > 0);
  const profileCompleted = Boolean(user.username && user.email && user.bio && user.profileImage);
  return NextResponse.json({
    userId: user._id?.toString?.() ?? user._id,
    aadharEntered,
    profileCompleted
  });
}
