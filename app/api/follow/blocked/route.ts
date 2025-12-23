// Block/unblock user API
import { NextRequest, NextResponse } from 'next/server';
// JWT import removed
import { connectToDB } from '../../../../lib/mongoose';
import User from '../../../../models/User';

export async function PATCH(req: NextRequest) {
  try {
    // JWT and authorization header removed: public access
    await connectToDB();
    const body = await req.json();
    const { userId, targetUserId, block } = body;
    if (!userId || !targetUserId || typeof block !== 'boolean') {
      return NextResponse.json({ data: { status: false, message: 'userId, targetUserId, and block required' } }, { status: 400 });
    }
    const user = await User.findById(userId);
    if (!user) return NextResponse.json({ data: { status: false, message: 'User not found' } }, { status: 404 });
    user.blockedUsers = user.blockedUsers || [];
    if (block) {
      if (!user.blockedUsers.includes(targetUserId)) user.blockedUsers.push(targetUserId);
    } else {
      user.blockedUsers = user.blockedUsers.filter((id: string) => id !== targetUserId);
    }
    await user.save();
    return NextResponse.json({ data: { status: true, message: block ? 'User blocked' : 'User unblocked' } });
  } catch (error) {
    console.log('Error in block/unblock user:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}

// Swagger documentation for this endpoint
export const swagger = {
  openapi: "3.0.0",
  info: {
    title: "Block/Unblock User",
    version: "1.0.0"
  },
  // JWT security removed
  paths: {
    "/api/follow/blocked": {
      patch: {
        tags: ["Follow"],
        summary: "Block or unblock a user",
        requestBody: {
          content: {
            "application/json": {
              schema: { "$ref": "#/components/schemas/BlockAction" },
              example: { userId: "user_id_here", targetUserId: "target_id_here", block: true }
            }
          }
        },
        responses: {
          "200": {
            description: "User blocked or unblocked",
            content: {
              "application/json": {
                schema: { "$ref": "#/components/schemas/DefaultResponse" }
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
      BlockAction: {
        type: "object",
        properties: {
          userId: { type: "string" },
          targetUserId: { type: "string" },
          block: { type: "boolean" }
        },
        required: ["userId", "targetUserId", "block"]
      },
      DefaultResponse: {
        type: "object",
        properties: {
          data: {
            type: "object",
            properties: {
              status: { type: "boolean" },
              message: { type: "string" }
            },
            required: ["status", "message"]
          }
        },
        required: ["data"]
      }
    }
  }
};
