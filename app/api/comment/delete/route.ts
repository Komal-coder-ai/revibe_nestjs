import { NextRequest, NextResponse } from 'next/server';
import Comment from '@/models/Comment';
import { commentIdSchema, updateCommentSchema } from '../validator/schemas';
import { connectToDB } from '@/lib/mongoose';

export const swagger = {
  paths: {
    "/api/comment/delete": {
      post: {
        tags: ["Comment"],
        summary: "Soft delete a comment",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DeleteComment" }
            }
          }
        },
        responses: {
          "200": { description: "Comment deleted", content: { "application/json": {} } },
          "400": { description: "Validation error", content: { "application/json": {} } },
          "500": { description: "Server error", content: { "application/json": {} } }
        }
      }
    }
  },
  components: {
    schemas: {
      DeleteComment: {
        type: "object",
        properties: {
          commentId: { type: "string", example: "65a1b2c3d4e5f6a7b8c9d0e4" }
        },
        required: ["commentId"]
      }
    }
  }
};

export async function POST(request: NextRequest) {
  await connectToDB();
  try {
    const body = await request.json();
    const parsed = commentIdSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({
        data: {
          status: false,
          message: 'Validation error',
          errors: parsed.error.errors
        }
      }, { status: 400 });
    }
    const { commentId } = parsed.data;
    const comment = await Comment.findByIdAndUpdate(commentId, { isDeleted: true }, { new: true });
    if (!comment) {
      return NextResponse.json({
        data: {
          status: false,
          message: 'Comment not found'
        }
      }, { status: 404 });
    }
    return NextResponse.json({
      data: {
        status: true,
        message: 'Comment deleted',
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
