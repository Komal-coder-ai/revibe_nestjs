// Swagger documentation for this endpoint
export const swagger = {
  openapi: "3.0.0",
  info: {
    title: "Logout User",
    version: "1.0.0"
  },
  paths: {
    "/api/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Logout user",
        requestBody: {
          content: {
            "application/json": {
              schema: { "$ref": "#/components/schemas/AccessToken" },
              example: { accessToken: "<access_token>" }
            }
          }
        },
        responses: {
          "200": {
            description: "Logged out",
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
      AccessToken: {
        type: "object",
        properties: {
          accessToken: { type: "string" }
        },
        required: ["accessToken"]
      }
    }
  }
};
import { NextResponse } from 'next/server';
import { connectToDB } from '../../../../lib/mongoose';
import { verify } from 'jsonwebtoken';
import User from '../../../../models/User';

export async function POST(req: Request) {
  try {
    await connectToDB();
    const body = await req.json();
    const { accessToken } = body as { accessToken?: string };
    if (!accessToken) {
      return NextResponse.json({
        data: {
          status: false,
          message: 'accessToken required'
        }
      },
        { status: 400 });
    }

    // let userId;
    // try {
    //   const decoded = verify(accessToken, process.env.JWT_SECRET!);

    //   userId = decoded.userId || decoded.sub;
    // } catch (err) {
    //   return NextResponse.json({ data: { status: false, message: 'Invalid accessToken' } }, { status: 401 });
    // }

    // Find user by userId and clear refreshToken
    // const user = await User.findById(userId);
    // if (user) {
    //   user.refreshToken = '';
    //   await user.save();
    // }

    return NextResponse.json({ data: { status: true, message: 'Logged out' } });
  } catch (error) {
    console.log('Error in logout:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
