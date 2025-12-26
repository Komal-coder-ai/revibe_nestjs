import { NextRequest, NextResponse } from 'next/server';
import Comment from '@/models/Comment';
import { createCommentSchema } from '../validator/schemas';
import { connectToDB } from '@/lib/mongoose';

export const swagger = {
  paths: {
    "/api/comment/add": {
      post: {
        tags: ["Comment"],
        summary: "Create a comment or reply on a post",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateComment" }
            }
          }
        },
        responses: {
          "200": { description: "Comment created", content: { "application/json": {} } },
          "400": { description: "Validation error", content: { "application/json": {} } },
          "500": { description: "Server error", content: { "application/json": {} } }
        }
      }
    }
  },
  components: {
    schemas: {
      CreateComment: {
        type: "object",
        properties: {
          postId: { type: "string", example: "65a1b2c3d4e5f6a7b8c9d0e1" },
          userId: { type: "string", example: "65a1b2c3d4e5f6a7b8c9d0e2" },
          content: { type: "string", example: "Nice post! @user" },
          mentions: { type: "array", items: { type: "string" }, example: ["65a1b2c3d4e5f6a7b8c9d0e2"] },
          parentId: { type: "string", example: "65a1b2c3d4e5f6a7b8c9d0e3", nullable: true }
        },
        required: ["postId", "content"]
      }
    }
  }
};

export async function POST(request: NextRequest) {
  await connectToDB();
  try {
    const body = await request.json();
    const parsed = createCommentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({
        data: {
          status: false,
          message: 'Validation error',
          errors: parsed.error.errors
        }
      }, { status: 400 });
    }
    const { postId, userId, content, mentions = [], parentId = null } = parsed.data;
    const comment = await Comment.create({
      postId,
      userId,
      content,
      mentions,
      parentId,
      isDeleted: false
    });
    return NextResponse.json({
      data: {
        status: true,
        message: 'Comment created',
        comment
      }
    });
  } catch (error: any) {
    console.log(error);
    
    return NextResponse.json({
      data: {
        status: false,
        message: error.message
      }
    }, { status: 500 });
  }
}

