// Followers & following count API
import { NextRequest, NextResponse } from 'next/server';
// JWT import removed
import { connectToDB } from '../../../../lib/mongoose';
import Follow from '../../../../models/Follow';

export async function GET(req: NextRequest) {
  try {
    // JWT and authorization header removed: public access
    await connectToDB();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    if (!userId) return NextResponse.json({ data: { status: false, message: 'userId required' } }, { status: 400 });
    // Validate userId is a valid MongoDB ObjectId
    if (!/^[a-fA-F0-9]{24}$/.test(userId)) {
      return NextResponse.json({ data: { status: false, message: 'Invalid userId format' } }, { status: 400 });
    }
    try {
      const followers = await Follow.countDocuments({ following: userId, status: 'accepted', isDeleted: false });
      const following = await Follow.countDocuments({ follower: userId, status: 'accepted', isDeleted: false });
      return NextResponse.json({ data: { status: true, message: 'Counts fetched', followers, following } });
    } catch (err: any) {
      return NextResponse.json({ data: { status: false, message: 'Server error', error: err?.message || err } }, { status: 500 });
    }
  } catch (error) {
    console.log('Error in follow counts:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}

// Swagger documentation for this endpoint
export const swagger = {
  openapi: "3.0.0",
  info: {
    title: "Followers/Following Counts",
    version: "1.0.0"
  },
  // JWT security removed
  paths: {
    "/api/follow/counts": {
      get: {
        tags: ["Follow"],
        summary: "Get followers and following counts",
        parameters: [
          { name: "userId", in: "query", required: true, schema: { type: "string" } }
        ],
        responses: {
          "200": {
            description: "Counts",
            content: {
              "application/json": {
                schema: { "$ref": "#/components/schemas/CountsResponse" }
              }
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
      CountsResponse: {
        type: "object",
        properties: {
          data: {
            type: "object",
            properties: {
              status: { type: "boolean" },
              message: { type: "string" },
              followers: { type: "integer" },
              following: { type: "integer" }
            },
            required: ["status", "message", "followers", "following"]
          }
        },
        required: ["data"]
      }
    }
  }
};
