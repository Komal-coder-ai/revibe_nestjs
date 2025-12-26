// Swagger documentation for this endpoint
export const swagger = {
  openapi: "3.0.0",
  info: {
    title: "Update User Profile",
    version: "1.0.0"
  },
  // JWT security removed
  paths: {
    "/api/user/updateProfile": {
      patch: {
        tags: ["User"],
        summary: "Update user profile",
        requestBody: {
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UpdateUserProfile" },
              example: {
                userId: "<user_id>",
                name: "John Doe",
                mobile: "9876543210",
                countryCode: "+91",
                username: "john",
                email: "john@example.com",
                bio: "Hello!",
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
                ]
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Profile updated",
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
    },
    schemas: {
      UpdateUserProfile: {
        type: "object",
        properties: {
          userId: { type: "string" },
          name: { type: "string" },
          mobile: { type: "string" },
          countryCode: { type: "string" },
          username: { type: "string" },
          email: { type: "string", format: "email" },
          bio: { type: "string" },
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
          }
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
// JWT import removed
import { connectToDB } from '../../../../lib/mongoose';
import User from '../../../../models/User';
import { updateUserProfileSchema } from '../validator/schemas';

// PATCH /api/user/updateProfile
export async function PATCH(req: Request) {
  try {
    // JWT and authorization header removed: public access
    await connectToDB();
    const body = await req.json();

    const { userId, name, mobile, countryCode, username, email, bio, profileImage, coverImage } = body;
    if (!userId) return NextResponse.json(
      {
        data: {
          status: false,
          message: 'userId required'
        }
      },
      { status: 400 });

    // Check for unique username if provided
    if (username) {
      const existing = await User.findOne({ username, _id: { $ne: userId } });
      if (existing) {
        return NextResponse.json(
          {
            data:
            {
              status: false,
              message: 'Username already taken'
            }
          }, { status: 409 });
      }
    }
    // Check for unique email if provided
    if (email) {
      const existing = await User.findOne({ email, _id: { $ne: userId } });
      if (existing) {
        return NextResponse.json(
          {
            data:
            {
              status: false,
              message: 'Email already in use'
            }
          }, { status: 409 });
      }
    }

    // check for unique mobile if provided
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
    if (mobile) update.mobile = mobile;
    if (countryCode) update.countryCode = countryCode;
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

    const user = await User.findByIdAndUpdate(userId, update, { new: true });
    if (!user) return NextResponse.json({ data: { status: false, message: 'User not found' } }, { status: 404 });

    const userObj = user.toObject ? user.toObject() : user;
    userObj.userId = userObj._id?.toString?.() ?? userObj._id;
    delete userObj._id;

    // Ensure all new fields are present in the response
    userObj.refreshToken = userObj.refreshToken || { token: '', expiresAt: null };
    userObj.otp = userObj.otp || '';
    userObj.otpExpiresAt = userObj.otpExpiresAt || null;
    return NextResponse.json({
      data: {
        status: true,
        message: 'Profile updated',
        user: userObj
      }
    });

  } catch (error) {
    console.error('Error updating user profile:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
