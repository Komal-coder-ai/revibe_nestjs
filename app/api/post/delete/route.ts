// Swagger documentation for this endpoint
export const swagger = {
  paths: {
    "/api/post/delete": {
      patch: {
        tags: ["Post"],
        summary: "Soft delete a post",
        requestBody: {
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/DeletePost" },
              example: { postId: "<post_id>" }
            }
          }
        },
        responses: {
          "200": {
            description: "Post deleted",
            content: { "application/json": {} }
          }
        }
      }
    }
  },
  components: {
    schemas: {
      DeletePost: {
        type: "object",
        properties: {
          postId: { type: "string" }
        },
        required: ["postId"]
      }
    }
  }
};
import { NextRequest, NextResponse } from 'next/server';
import { connectToDB } from '../../../../lib/mongoose';
import Post from '../../../../models/Post';

// PATCH /api/post/delete - Soft delete a post
export async function PATCH(req: NextRequest) {
  try {
    await connectToDB();
    const { postId } = await req.json();
    if (!postId) return NextResponse.json(
      {
        data:
        {
          status: false,
          message: 'postId required'
        }
      }, { status: 400 });
    const post = await Post.findByIdAndUpdate(postId, { isDeleted: true }, { new: true });
    if (!post) return NextResponse.json(
      {
        data: {
          status: false,
          message: 'Post not found'
        }
      },
      { status: 404 });
    return NextResponse.json(
      {
        data: {
          status: true,
          message: 'Post deleted', post
        }
      });
  } catch (error) {
    console.error('Error deleting post:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
