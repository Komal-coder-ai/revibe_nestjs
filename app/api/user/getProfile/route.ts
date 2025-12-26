// Swagger documentation for this endpoint
export const swagger = {
  openapi: "3.0.0",
  info: {
    title: "Get User Profile",
    version: "1.0.0"
  },
  // security: [{ bearerAuth: [] }],
  paths: {
    "/api/user/getProfile": {
      get: {
        tags: ["User"],
        summary: "Get user profile",
        parameters: [
          {
            name: "userId",
            in: "query",
            required: true,
            schema: { type: "string" },
            description: "User ID"
          }
        ],
        responses: {
          "200": {
            description: "Profile fetched",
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
// import { verifyAccessToken } from '../../../../lib/jwt';
import { connectToDB } from '../../../../lib/mongoose';
import User from '../../../../models/User';

// GET /api/user/get-profile?userId=...
export async function GET(req: Request) {
  try {
    // JWT and authorization header removed: public access
    await connectToDB();
    const { searchParams } = new URL(req.url!);
    const userId = searchParams.get('userId');
    if (!userId) return NextResponse.json({ data: { status: false, message: 'userId required' } }, { status: 400 });

    const user = await User.findById(userId);
    if (!user) return NextResponse.json({ data: { status: false, message: 'User not found' } }, { status: 404 });

    // Get followers and followings count
    const [followers, followings] = await Promise.all([
      (await import('../../../../models/Follow')).default.countDocuments({ following: userId, status: 'accepted', isDeleted: false }),
      (await import('../../../../models/Follow')).default.countDocuments({ follower: userId, status: 'accepted', isDeleted: false })
    ]);


    const raw = user.toObject ? user.toObject() : user;
    const profile = {
      userId: raw._id?.toString?.() ?? raw._id,
      countryCode: raw.countryCode || '',
      mobile: raw.mobile || '',
      aadhar: raw.aadhar || '',
      username: raw.username || '',
      email: raw.email || '',
      bio: raw.bio || '',
      profileImage: raw.profileImage || '',
      coverImage: raw.coverImage || '',
      isVerified: !!raw.isVerified,
      followers,
      followings
    };
    // console.log(profile);
    
    return NextResponse.json({ data: { status: true, message: 'Profile fetched', user: profile } });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
