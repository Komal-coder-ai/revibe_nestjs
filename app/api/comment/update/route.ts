import { NextRequest, NextResponse } from 'next/server';
import Comment from '@/models/Comment';
import { commentIdSchema, updateCommentSchema } from '../validator/schemas';
import { connectToDB } from '@/lib/mongoose';

export const swagger = {
  paths: {
    "/api/comment/update": {
      post: {
        tags: ["Comment"],
        summary: "Update a comment's content and mentions",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UpdateComment" }
            }
          }
        },
        responses: {
          "200": { description: "Comment updated", content: { "application/json": {} } },
          "400": { description: "Validation error", content: { "application/json": {} } },
          "404": { description: "Comment not found", content: { "application/json": {} } },
          "500": { description: "Server error", content: { "application/json": {} } }
        }
      }
    }
  },
  components: {
    schemas: {
      UpdateComment: {
        type: "object",
        properties: {
          commentId: { type: "string", example: "65a1b2c3d4e5f6a7b8c9d0e4" },
          content: { type: "string", example: "Updated comment! @user" },
          mentions: { type: "array", items: { type: "string" }, example: ["65a1b2c3d4e5f6a7b8c9d0e2"] }
        },
        required: ["commentId", "content"]
      }
    }
  }
};

export async function POST(request: NextRequest) {
  await connectToDB();
  try {
    const body = await request.json();
    const idParsed = commentIdSchema.safeParse({ commentId: body.commentId });
    const updateParsed = updateCommentSchema.safeParse({ content: body.content, mentions: body.mentions });
    if (!idParsed.success || !updateParsed.success) {
      return NextResponse.json({
        data: {
          status: false,
          message: 'Validation error',
          errors: [idParsed.error?.errors, updateParsed.error?.errors]
        }
      }, { status: 400 });
    }
    const { commentId } = idParsed.data;
    const { content, mentions = [] } = updateParsed.data;
    const comment = await Comment.findByIdAndUpdate(commentId, { content, mentions }, { new: true });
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
        message: 'Comment updated',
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
