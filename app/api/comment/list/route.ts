import { z } from 'zod';
// import { createCommentSchema, updateCommentSchema, commentIdSchema, getCommentsSchema } from './validator/schemas';

export const swagger = {
  paths: {
    "/api/comment/list": {
      get: {
        tags: ["Comment"],
        summary: "Get comments for a post with pagination and replies",
        parameters: [
          { name: "postId", in: "query", schema: { type: "string" }, required: true },
          { name: "page", in: "query", schema: { type: "integer", default: 1 }, required: false },
          { name: "limit", in: "query", schema: { type: "integer", default: 10 }, required: false }
        ],
        responses: {
          "200": { description: "Comments list", content: { "application/json": {} } },
          "400": { description: "Validation error", content: { "application/json": {} } },
          "500": { description: "Server error", content: { "application/json": {} } }
        }
      }
    }
  }
};


import { NextRequest, NextResponse } from 'next/server';
import Comment from '@/models/Comment';
import { connectToDB } from '@/lib/mongoose';
import mongoose from 'mongoose';
import Like from '@/models/Like';

type UserProfile = {
  name?: string;
  username?: string;
  profileImage?: any;
};

type CommentDoc = {
  _id: any;
  postId: any;
  userId: any;
  content: string;
  mentions: any[];
  parentId?: any;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
  userProfile?: UserProfile | null;
  replies?: CommentDoc[];
  likeCount?: number;
};


export async function GET(request: NextRequest) {
  await connectToDB();
  try {
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get('postId');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    if (!postId || postId.length !== 24) {
      return NextResponse.json({
        data: {
          status: false,
          message: 'Invalid postId'
        }
      }, { status: 400 });
    }
    // Fetch all comments for the post
    const allComments: CommentDoc[] = await Comment.find({ postId, isDeleted: false }).sort({ createdAt: 1 }).lean();
    // Get like counts for all comments
    const commentIds = allComments.map(c => c._id);
    const likeCountsArr = await Like.aggregate([
      { $match: { targetId: { $in: commentIds }, targetType: 'comment', isDeleted: false } },
      { $group: { _id: '$targetId', count: { $sum: 1 } } }
    ]);
    const likeCounts: Record<string, number> = {};
    likeCountsArr.forEach((l: any) => {
      likeCounts[l._id.toString()] = l.count;
    });
    // Fetch all users for these comments
    const userIds = [...new Set(allComments.map(c => c.userId.toString()))];
    const users = await mongoose.connection.collection('users').find({ _id: { $in: userIds.map(id => new mongoose.Types.ObjectId(id)) } }).toArray();
    const userMap: Record<string, UserProfile> = {};
    users.forEach((u: any) => {
      userMap[u._id.toString()] = {
        name: u.name,
        username: u.username,
        profileImage: Array.isArray(u.profileImage) ? u.profileImage[0] : null
      };
    });
    // Attach user info to each comment
    allComments.forEach((c: CommentDoc) => {
      c.userProfile = userMap[c.userId.toString()] || null;
      c.replies = [];
      c.likeCount = likeCounts[c._id.toString()] || 0;
    });
    // Build a map of comments by _id
    const commentMap: Record<string, CommentDoc> = {};
    allComments.forEach((c: CommentDoc) => { commentMap[c._id.toString()] = c; });
    // Build tree: attach each comment to its parent
    const roots: CommentDoc[] = [];
    allComments.forEach((c: CommentDoc) => {
      if (c.parentId) {
        const parent = commentMap[c.parentId.toString()];
        if (parent) parent.replies!.push(c);
      } else {
        roots.push(c);
      }
    });
    // Pagination for top-level comments
    const total = roots.length;
    const pagedRoots = roots.slice((page - 1) * limit, page * limit);
    return NextResponse.json({
      data: {
        status: true,
        message: 'Comments fetched',
        comments: pagedRoots,
        total,
        page,
        limit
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
