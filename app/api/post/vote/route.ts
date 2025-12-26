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
                              count: { type: "number" },
                              percent: { type: "number" }
                            }
                          }
                        },
                        totalVotes: { type: "number" },
                        postId: { type: "string" }
                      },
                      required: ["status", "message", "pollResults", "totalVotes", "postId"]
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
import Vote from '../../../../models/Vote';
import { votePollSchema } from '../validator/schemas';

// PATCH /api/post/vote - Vote on a poll option
export async function PATCH(req: NextRequest) {
  try {
    await connectToDB();
    const body = await req.json();
    const parse = votePollSchema.safeParse(body);
    if (!parse.success) {
      return NextResponse.json(
        {
          data: {
            status: false,
            message: 'Validation error',
            errors: parse.error.errors
          }
        },
        { status: 400 });
    }
    const { postId, userId, optionIndex } = parse.data;
    const post = await Post.findById(postId);
    if (!post || (post.type !== 'poll' && post.type !== 'quiz')) {
      return NextResponse.json(
        {
          data: {
            status: false,
            message: 'Poll/Quiz not found'
          }
        },
        { status: 404 });
    }
    // Prevent double voting using Vote model
    const existingVote = await Vote.findOne({ user: userId, post: postId });
    if (existingVote) {
      return NextResponse.json(
        {
          data: {
            status: false,
            message: 'User already voted'
          }
        },
        { status: 409 });
    }
    // For quiz, check if answer is correct
    let isCorrect: boolean | undefined = undefined;
    let type: 'poll' | 'quiz' = post.type;
    if (type === 'quiz' && typeof post.correctOption === 'number') {
      isCorrect = post.correctOption === optionIndex;
    }
    // Save vote
    await Vote.create({ user: userId, post: postId, optionIndex, isCorrect, type });
    // Aggregate poll/quiz results
    const allVotes = await Vote.find({ post: postId });
    const totalVotes = allVotes.length;
    const optionCounts: Record<number, number> = {};
    allVotes.forEach((v: any) => {
      optionCounts[v.optionIndex] = (optionCounts[v.optionIndex] || 0) + 1;
    });
    const pollResults = (post.options || []).map((_: any, idx: number) => ({
      optionIndex: idx,
      count: optionCounts[idx] || 0,
      percent: totalVotes > 0 ? Math.round(((optionCounts[idx] || 0) / totalVotes) * 100) : 0
    }));
    return NextResponse.json({
      data: {
        status: true,
        message: 'Vote recorded',
        pollResults,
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
