// Swagger documentation for this endpoint
export const swagger = {
  paths: {
    "/api/post/list": {
      get: {
        tags: ["Post"],
        summary: "List posts with pagination",
        parameters: [
          { name: "userId", in: "query", required: true, schema: { type: "string" }, description: "Currently logged-in user ID (for like/feed info) (required)", example: "65a1b2c3d4e5f6a7b8c9d0e1" },
          { name: "targetUserId", in: "query", schema: { type: "string" }, description: "User ID whose posts to fetch (profile view)", example: "65a1b2c3d4e5f6a7b8c9d0e2" },
          { name: "feed", in: "query", schema: { type: "boolean", default: false }, description: "Set to true for main feed", example: false },
          { name: "type", in: "query", schema: { type: "string", enum: ["video", "image", "text"] }, description: "Filter posts by type (video, image, text)", example: "video" },
          { name: "hashtag", in: "query", schema: { type: "string" }, description: "Filter posts by hashtag (without #, e.g. fun)", example: "fun" },
          { name: "page", in: "query", schema: { type: "integer", default: 1 }, description: "Page number", example: 1 },
          { name: "limit", in: "query", schema: { type: "integer", default: 10 }, description: "Results per page", example: 10 },
          { name: "sort", in: "query", schema: { type: "string", default: "createdAt" }, description: "Sort field", example: "createdAt" }
        ],
        responses: {
          "200": {
            description: "List of posts",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        status: { type: "boolean" },
                        posts: {
                          type: "array",
                          items: {
                            type: "object",
                            properties: {
                              postId: { type: "string" },
                              user: { type: "object" },
                              taggedUsers: { type: "array" },
                              type: { type: "string" },
                              media: { type: "array" },
                              text: { type: "string" },
                              caption: { type: "string" },
                              location: { type: "string" },
                              hashtags: { type: "array" },
                              options: { type: "array" },
                              correctOption: { type: "integer" },
                              createdAt: { type: "string" },
                              updatedAt: { type: "string" },
                              commentCount: { type: "integer" },
                              likeCount: { type: "integer" },
                              userLike: { type: "boolean", description: "Whether the logged-in user has liked this post" },
                              totalVotes: { type: "integer", description: "Total votes (for poll/quiz)" }
                            }
                          }
                        },
                        trending: {
                          type: "array",
                          description: "Trending hashtags (if feed=true)",
                          items: {
                            type: "object",
                            properties: {
                              tag: { type: "string" },
                              count: { type: "number" }
                            }
                          }
                        },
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
                },
                example: {
                  data: {
                    status: true,
                    posts: [/* ...post objects... */],
                    trending: [
                      { tag: "fun", count: 42 },
                      { tag: "music", count: 30 }
                    ],
                    pagination: {
                      page: 1,
                      limit: 10,
                      total: 100,
                      totalPages: 10
                    }
                  }
                }
              }
            }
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
import Hashtag from '../../../../models/Hashtag';
import mongoose from 'mongoose';
import Comment from '../../../../models/Comment';
import Vote from '../../../../models/Vote';
import Like from '../../../../models/Like';
import Follow from '../../../../models/Follow';

// GET /api/post/list?user=...&page=1&limit=10&sort=createdAt
// GET /api/post/list?feed=true&userId=...&page=1&limit=10&sort=createdAt
// feed=true returns main feed, userId returns user profile posts, both omitted returns all posts (admin/explore)
export async function GET(req: NextRequest) {
  try {
    await connectToDB();
    const { searchParams } = new URL(req.url);
    // userId: currently logged-in user (for like/feed info), targetUserId: whose posts to fetch
    const userId = searchParams.get('userId');
    const targetUserId = searchParams.get('targetUserId');
    if (!userId) {
      return NextResponse.json({ data: { status: false, message: 'userId is required' } }, { status: 400 });
    }
    const feed = searchParams.get('feed') === 'true';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const sort = searchParams.get('sort') || 'createdAt';
    const type = searchParams.get('type');
    const hashtag = searchParams.get('hashtag');
    // console.log(type);'=

    let filter: any = { isDeleted: false };
    // If targetUserId is provided, fetch posts for that user (profile view)
    if (targetUserId) {
      filter.user = new mongoose.Types.ObjectId(targetUserId);
    } else if (feed) {
      // TODO: Add logic for following users, algorithmic feed, etc.
      // For now, just return all posts (could filter by following in future)
    }
    // If not profile view, but userId is provided, you can use it for feed logic or personalization
    if (type) {
      filter.type = type;
    }
    if (hashtag) {
      filter.hashtags = hashtag.toLowerCase();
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
          createdAt: 1,
          updatedAt: 1
        }
      }
    ]);
    // For poll/quiz posts, aggregate votes from Vote model
    const postIds = posts.map((p: any) => p._id);
    const votes = await Vote.find({ post: { $in: postIds } });

    // Get like status for each post for the current user (userId)
    let userLikesMap: Record<string, boolean> = {};
    if (userId) {
      const userLikes = await Like.find({ targetId: { $in: postIds }, targetType: 'post', user: userId, isDeleted: false }).select('targetId');
      userLikesMap = userLikes.reduce((acc: Record<string, boolean>, like: any) => {
        acc[like.targetId.toString()] = true;
        return acc;
      }, {});
    }

    // Get comment counts for all posts in one query
    const commentCountsArr = await Comment.aggregate([
      { $match: { postId: { $in: postIds }, isDeleted: false } },
      { $group: { _id: '$postId', count: { $sum: 1 } } }
    ]);
    const commentCounts: Record<string, number> = {};
    commentCountsArr.forEach((c: any) => {
      commentCounts[c._id.toString()] = c.count;
    });

    // Get like counts for all posts in one query
    const likeCountsArr = await Like.aggregate([
      { $match: { targetId: { $in: postIds }, targetType: 'post', isDeleted: false } },
      { $group: { _id: '$targetId', count: { $sum: 1 } } }
    ]);
    const likeCounts: Record<string, number> = {};
    likeCountsArr.forEach((l: any) => {
      likeCounts[l._id.toString()] = l.count;
    });

    // Get followers count for all post users
    const userIds = posts.map((p: any) => p.user?._id).filter(Boolean);
    const followersArr = await Follow.aggregate([
      { $match: { following: { $in: userIds }, status: 'accepted', isDeleted: false } },
      { $group: { _id: '$following', count: { $sum: 1 } } }
    ]);
    const followersCountMap: Record<string, number> = {};
    followersArr.forEach((f: any) => {
      followersCountMap[f._id.toString()] = f.count;
    });

    const postsWithPollStats = posts.map(post => {
      // Convert _id to postId for all posts
      const { _id, ...rest } = post;
      let basePost = { ...rest, postId: _id };
      // Add commentCount and likeCount
      const commentCount = commentCounts[_id.toString()] || 0;
      const likeCount = likeCounts[_id.toString()] || 0;
      // Add followersCount to user
      if (basePost.user && basePost.user._id) {
        basePost.user.followersCount = followersCountMap[basePost.user._id.toString()] || 0;
      }
      // Add userLike status for the current user
      const userLike = userLikesMap[_id.toString()] || false;
      if ((post.type === 'poll' || post.type === 'quiz') && Array.isArray(post.options)) {
        const postVotes = votes.filter((v: any) => v.post.toString() === post._id.toString());
        const totalVotes = postVotes.length;
        const optionCounts: Record<number, number> = {};
        postVotes.forEach((v: any) => {
          optionCounts[v.optionIndex] = (optionCounts[v.optionIndex] || 0) + 1;
        });
        const pollResults = post.options.map((opt: any, idx: number) => ({
          optionIndex: idx,
          text: opt.text,
          count: typeof optionCounts[idx] === 'number' ? optionCounts[idx] : 0,
          percent: totalVotes > 0 && typeof optionCounts[idx] === 'number'
            ? Math.round((optionCounts[idx] / totalVotes) * 100)
            : 0
        }));
        // Remove original options from response, send as 'options' key
        return { ...basePost, totalVotes, options: pollResults, commentCount, likeCount, userLike };
      }
      return { ...basePost, commentCount, likeCount, userLike };
    });
    const total = await Post.countDocuments(filter);
    let trending = [];
    if (feed) {
      trending = await Hashtag.find({}).sort({ count: -1 }).limit(10).select('tag count -_id');
    }
    return NextResponse.json({
      data: {
        status: true,
        posts: postsWithPollStats,
        trending,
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
