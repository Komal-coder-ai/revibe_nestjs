// Swagger documentation for this endpoint
export const swagger = {
  paths: {
    "/api/post/list": {
      get: {
        tags: ["Post"],
        summary: "List posts with pagination",
        parameters: [
          { name: "userId", in: "query", schema: { type: "string" }, description: "User ID for profile posts", example: "65a1b2c3d4e5f6a7b8c9d0e1" },
          { name: "feed", in: "query", schema: { type: "boolean", default: false }, description: "Set to true for main feed", example: false },
          { name: "page", in: "query", schema: { type: "integer", default: 1 }, description: "Page number", example: 1 },
          { name: "limit", in: "query", schema: { type: "integer", default: 10 }, description: "Results per page", example: 10 },
          { name: "sort", in: "query", schema: { type: "string", default: "createdAt" }, description: "Sort field", example: "createdAt" }
        ],
        responses: {
          "200": {
            description: "List of posts",
            content: { "application/json": {} }
          }
        }
      }
    }
  },
  components: {
    schemas: {}
  }
};
import { NextRequest, NextResponse } from 'next/server';
import { connectToDB } from '../../../../lib/mongoose';
import Post from '../../../../models/Post';
import mongoose from 'mongoose';

// GET /api/post/list?user=...&page=1&limit=10&sort=createdAt
// GET /api/post/list?feed=true&userId=...&page=1&limit=10&sort=createdAt
// feed=true returns main feed, userId returns user profile posts, both omitted returns all posts (admin/explore)
export async function GET(req: NextRequest) {
  try {
    await connectToDB();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const feed = searchParams.get('feed') === 'true';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const sort = searchParams.get('sort') || 'createdAt';
    let filter: any = { isDeleted: false };
    if (userId) {
      filter.user = new mongoose.Types.ObjectId(userId);
    } else if (feed) {
      // TODO: Add logic for following users, algorithmic feed, etc.
      // For now, just return all posts (could filter by following in future)
    }
    const posts = await Post.aggregate([
      { $match: filter },
      { $sort: { [sort]: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user',
        }
      },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'users',
          localField: 'taggedUsers',
          foreignField: '_id',
          as: 'taggedUsers',
        }
      },
      {
        $project: {
          user: { username: 1, name: 1, profileImage: 1, _id: 1 },
          taggedUsers: { username: 1, name: 1, profileImage: 1, _id: 1 },
          type: 1,
          media: 1,
          text: 1,
          caption: 1,
          location: 1,
          hashtags: 1,
          options: 1,
          correctOption: 1,
          pollResults: 1,
          pollVoters: 1,
          createdAt: 1,
          updatedAt: 1
        }
      }
    ]);
    // Calculate totalVotes and add percent to each pollResult for poll posts
    const postsWithPollStats = posts.map(post => {
      if (post.type === 'poll' && Array.isArray(post.pollResults)) {
        const totalVotes = post.pollResults.reduce((sum: number, o: any) => sum + (o.count || 0), 0);
        const pollResultsWithPercent = post.pollResults.map((o: any) => ({
          optionIndex: o.optionIndex,
          count: o.count,
          percent: totalVotes > 0 ? Math.round((o.count / totalVotes) * 100) : 0
        }));
        return { ...post, totalVotes, pollResults: pollResultsWithPercent };
      }
      return post;
    });
    const total = await Post.countDocuments(filter);
    return NextResponse.json({
      data: {
        status: true,
        posts: postsWithPollStats,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error listing posts:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
