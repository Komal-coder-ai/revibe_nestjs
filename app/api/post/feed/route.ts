// Swagger documentation for this endpoint
export const swagger = {
  paths: {
    "/api/post/feed": {
      get: {
        tags: ["Post"],
        summary: "Get all posts for feed (Instagram-style)",
        parameters: [
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } },
          { name: "sort", in: "query", schema: { type: "string" } }
        ],
        responses: {
          "200": {
            description: "Feed posts with pagination",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        status: { type: "boolean" },
                        posts: { type: "array", items: { type: "object" } },
                        pagination: {
                          type: "object",
                          properties: {
                            page: { type: "integer" },
                            limit: { type: "integer" },
                            total: { type: "integer" },
                            totalPages: { type: "integer" }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
};
import { NextRequest, NextResponse } from 'next/server';
import { connectToDB } from '../../../../lib/mongoose';
import Post from '../../../../models/Post';

// GET /api/post/feed?page=1&limit=10&sort=createdAt
export async function GET(req: NextRequest) {
  await connectToDB();
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '10', 10);
  const sort = searchParams.get('sort') || 'createdAt';
  const filter: any = { isDeleted: false };
  // In the future, add algorithmic filtering here
  const posts = await Post.find(filter)
    .sort({ [sort]: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('user', 'username name profileImage')
    .populate('taggedUsers', 'username name profileImage');
  const total = await Post.countDocuments(filter);
  return NextResponse.json({
    data: {
      status: true,
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  });
}
