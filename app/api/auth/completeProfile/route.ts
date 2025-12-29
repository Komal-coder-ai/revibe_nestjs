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
                mobile: "9039418742",
                countryCode: "+91",
                profileImage: [
                  {
                    imageUrl: "url",
                    thumbUrl: "thumb_url",
                    type: "image/jpeg",
                    width: "1000",
                    height: "800",
                    orientation: "landscape",
                    format: "jpeg"
                  }
                ],
                coverImage: [
                  {
                    imageUrl: "cover_url",
                    thumbUrl: "cover_thumb_url",
                    type: "image/jpeg",
                    width: "1920",
                    height: "1080",
                    orientation: "landscape",
                    format: "jpeg"
                  }
                ],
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
          countryCode: { type: "string" },
          profileImage: {
            type: "array",
            items: {
              type: "object",
              properties: {
                imageUrl: { type: "string" },
                thumbUrl: { type: "string" },
                type: { type: "string" },
                width: { type: "string" },
                height: { type: "string" },
                orientation: { type: "string" },
                format: { type: "string" }
              }
            }
          },
          coverImage: {
            type: "array",
            items: {
              type: "object",
              properties: {
                imageUrl: { type: "string" },
                thumbUrl: { type: "string" },
                type: { type: "string" },
                width: { type: "string" },
                height: { type: "string" },
                orientation: { type: "string" },
                format: { type: "string" }
              }
            }
          },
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
import { z } from 'zod';

export const completeProfileSchema = z.object({
  userId: z.string(),
  name: z.string().min(3),
  username: z.string().min(3),
  email: z.string().email(),
  bio: z.string().optional(),
  mobile: z.string().optional(),
  countryCode: z.string().optional(),
  profileImage: z.array(z.object({
    imageUrl: z.string(),
    thumbUrl: z.string(),
    type: z.string(),
    width: z.string(),
    height: z.string(),
    orientation: z.string(),
    format: z.string(),
  })).optional(),
  coverImage: z.array(z.object({
    imageUrl: z.string(),
    thumbUrl: z.string(),
    type: z.string(),
    width: z.string(),
    height: z.string(),
    orientation: z.string(),
    format: z.string(),
  })).optional(),
  referralCode: z.string().optional(),
});

// ...existing code...

export async function POST(req: Request) {
  try {
    await connectToDB();
    const body = await req.json();
    const parse = completeProfileSchema.safeParse(body);
    if (!parse.success) return NextResponse.json(
      {
        data:
        {
          status: false,
          message: 'Validation error',
          errors: parse.error.errors
        }
      }, { status: 400 });
    const { userId, name, username, email, bio, profileImage, coverImage, mobile, countryCode, referralCode } = parse.data;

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
    // Check for unique email if provided
    if (email) {
      const existing = await User.findOne({ email, _id: { $ne: userId } });
      if (existing) {
        return NextResponse.json({ data: { status: false, message: 'Email already in use' } }, { status: 409 });
      }
    }
    // Check for unique mobile + countryCode if provided
    if (mobile && countryCode) {
      const existing = await User.findOne({ mobile, countryCode, _id: { $ne: userId } });
      if (existing) {
        return NextResponse.json(
          {
            data:
            {
              status: false,
              message: 'Mobile number already in use'
            }
          }, { status: 409 });
      }
    }


    const update: any = {};
    if (name) update.name = name;
    if (username) update.username = username;
    if (email) update.email = email;
    if (bio) update.bio = bio;
    if (profileImage) {
      if (typeof profileImage === 'string') {
        try {
          update.profileImage = JSON.parse(profileImage);
        } catch {
          update.profileImage = [];
        }
      } else {
        update.profileImage = profileImage;
      }
    }
    if (coverImage) {
      if (typeof coverImage === 'string') {
        try {
          update.coverImage = JSON.parse(coverImage);
        } catch {
          update.coverImage = [];
        }
      } else {
        update.coverImage = coverImage;
      }
    }
    if (mobile) update.mobile = mobile;
    if (countryCode) update.countryCode = countryCode;
    if (referralCode) update.referralCode = referralCode;
    if (referredBy) update.referredBy = referredBy;

    const user = await User.findByIdAndUpdate(userId, update, { new: true });
    if (!user) return NextResponse.json({ data: { status: false, message: 'User not found' } }, { status: 404 });

    const aadharEntered = Boolean(user.aadhar && user.aadhar.length > 0);
    const profileCompleted = Boolean(user.username && user.email && user.bio && user.profileImage && user.profileImage.length > 0);
    return NextResponse.json({
      data: {
        status: true,
        message: 'Profile completed successfully',
        userId: user._id?.toString?.() ?? user._id,
        aadharEntered,
        profileCompleted,

      }
    });
  } catch (error) {
    console.log('Error in complete profile:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });

  }
}
