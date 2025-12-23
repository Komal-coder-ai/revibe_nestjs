// Swagger documentation for this endpoint
export const swagger = {
  openapi: "3.0.0",
  info: {
    title: "Refresh Access Token",
    version: "1.0.0"
  },
  paths: {
    "/api/auth/refresh": {
      post: {
        tags: ["Auth"],
        summary: "Refresh access token",
        requestBody: {
          content: {
            "application/json": {
              schema: { "$ref": "#/components/schemas/RefreshToken" },
              example: { refreshToken: "<refresh_token>" }
            }
          }
        },
        responses: {
          "200": {
            description: "Access token refreshed",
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
      RefreshToken: {
        type: "object",
        properties: {
          refreshToken: { type: "string" }
        },
        required: ["refreshToken"]
      }
    }
  }
};
import { NextResponse } from 'next/server';
import { connectToDB } from '../../../../lib/mongoose';
// import RefreshToken from '../../../../models/RefreshToken';
import User from '../../../../models/User';
import { verifyRefreshToken, signAccessToken } from '../../../../lib/jwt';

export async function POST(req: Request) {
  try {
    await connectToDB();
    const body = await req.json();
    const { refreshToken } = body as { refreshToken?: string };
    if (!refreshToken) return NextResponse.json({ data: { status: false, message: 'refreshToken required' } }, { status: 400 });


    // Find user with this refresh token
    const user = await User.findOne({ refreshToken });
    if (!user) return NextResponse.json({ data: { status: false, message: 'Invalid refresh token' } }, { status: 401 });

    try {
      const payload: any = verifyRefreshToken(refreshToken) as any;
      // Already have user from above
      const access = signAccessToken({ sub: user._id.toString(), mobile: user.mobile });
      return NextResponse.json({ data: { status: true, message: 'Access token refreshed', accessToken: access, refreshToken } });
    } catch (e) {
      return NextResponse.json({ data: { status: false, message: 'Invalid token' } }, { status: 401 });
    }
  } catch (error) {
    console.log('Error in refresh token:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
