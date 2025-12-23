// Swagger documentation for this endpoint
export const swagger = {
  paths: {
    "/api/post/vote": {
      patch: {
        tags: ["Post"],
        summary: "Vote on a poll option",
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  postId: { type: "string" },
                  userId: { type: "string" },
                  optionIndex: { type: "number" }
                },
                required: ["postId", "userId", "optionIndex"]
              },
              example: { postId: "<post_id>", userId: "<user_id>", optionIndex: 1 }
            }
          }
        },
        responses: {
          "200": {
            description: "Vote recorded and poll results returned",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        status: { type: "boolean" },
                        message: { type: "string" },
                        pollResults: {
                          type: "array",
                          items: {
                            type: "object",
                            properties: {
                              optionIndex: { type: "number" },
                              count: { type: "number" }
                            }
                          }
                        },
                        percentages: {
                          type: "array",
                          items: {
                            type: "object",
                            properties: {
                              optionIndex: { type: "number" },
                              percent: { type: "number" }
                            }
                          }
                        },
                        totalVotes: { type: "number" },
                        postId: { type: "string" }
                      },
                      required: ["status", "message", "pollResults", "percentages", "totalVotes", "postId"]
                    }
                  },
                  required: ["data"]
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
import { votePollSchema } from '../validator/schemas';

// PATCH /api/post/vote - Vote on a poll option
export async function PATCH(req: NextRequest) {
  try {
    await connectToDB();
    const body = await req.json();
    const parse = votePollSchema.safeParse(body);
    if (!parse.success) {
      return NextResponse.json({ data: { status: false, message: 'Validation error', errors: parse.error.errors } }, { status: 400 });
    }
    const { postId, userId, optionIndex } = parse.data;
    const post = await Post.findById(postId);
    if (!post || post.type !== 'poll') {
      return NextResponse.json({ data: { status: false, message: 'Poll not found' } }, { status: 404 });
    }
    // Prevent double voting
    if (post.pollVoters && post.pollVoters.includes(userId)) {
      return NextResponse.json({ data: { status: false, message: 'User already voted' } }, { status: 409 });
    }
    // Initialize pollResults if missing
    if (!post.pollResults || post.pollResults.length !== post.options.length) {
      post.pollResults = post.options.map((_: any, idx: number) => ({ optionIndex: idx, count: 0 }));
    }
    post.pollResults[optionIndex].count += 1;
    post.pollVoters = post.pollVoters || [];
    post.pollVoters.push(userId);
    await post.save();
    // Calculate percentages
    const totalVotes = post.pollResults.reduce((sum: number, o: any) => sum + o.count, 0);
    const percentages = post.pollResults.map((o: any) => ({
      optionIndex: o.optionIndex,
      percent: totalVotes > 0 ? Math.round((o.count / totalVotes) * 100) : 0
    }));
    return NextResponse.json({
      data: {
        status: true,
        message: 'Vote recorded',
        pollResults: post.pollResults,
        percentages,
        totalVotes,
        postId: post._id
      }
    });
  } catch (error) {
    console.error('Error voting on poll:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
