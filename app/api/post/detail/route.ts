import { NextRequest, NextResponse } from 'next/server';
import { connectToDB } from '@/lib/mongoose';
import Post from '@/models/Post';
import User from '@/models/User';
import Comment from '@/models/Comment';
import Like from '@/models/Like';

export const swagger = {
    paths: {
        "/api/post/detail": {
            get: {
                tags: ["Post"],
                summary: "Get post details by postId",
                parameters: [
                    { name: "postId", in: "query", schema: { type: "string" }, required: true, description: "Post ID" }
                ],
                responses: {
                    "200": { description: "Post details", content: { "application/json": {} } },
                    "404": { description: "Post not found", content: { "application/json": {} } },
                    "400": { description: "Validation error", content: { "application/json": {} } },
                    "500": { description: "Server error", content: { "application/json": {} } }
                }
            }
        }
    }
};

export async function GET(request: NextRequest) {
    await connectToDB();
    try {
        const { searchParams } = new URL(request.url);
        const postId = searchParams.get('postId');
        if (!postId || postId.length !== 24) {
            return NextResponse.json({ data: { status: false, message: 'Invalid postId' } }, { status: 400 });
        }
        const post = await Post.findById(postId).lean() as any;
        if (!post || post.isDeleted) {
            return NextResponse.json({ data: { status: false, message: 'Post not found' } }, { status: 404 });
        }
        // Populate user info
        const user = await User.findById(post.user).lean() as any;
        const userObj = user ? {
            _id: user._id,
            name: user.name,
            username: user.username,
            profileImage: user.profileImage || []
        } : null;
        // Populate tagged users
        let taggedUsers: any[] = [];
        if (Array.isArray(post.taggedUsers) && post.taggedUsers.length > 0) {
            const tagged = await User.find({ _id: { $in: post.taggedUsers } }).lean();
            taggedUsers = tagged.map(u => ({
                _id: u._id,
                name: u.name,
                username: u.username,
                profileImage: u.profileImage || []
            }));
        }
        // Get comment count for this post
        const commentCount = await Comment.countDocuments({ postId, isDeleted: false });
        // Get like count for this post
        const likeCount = await Like.countDocuments({ targetId: post._id, targetType: 'post', isDeleted: false });
        // Format poll/quiz options if needed
        let options = post.options;
        let totalVotes = undefined;
        if ((post.type === 'poll' || post.type === 'quiz') && Array.isArray(post.options)) {
            // If you want to include poll results, you can aggregate votes here (not shown for brevity)
            // For now, just return options as-is
        }
        // Build response object to match post list
        const responsePost = {
            postId: post._id,
            user: userObj,
            taggedUsers,
            type: post.type,
            media: post.media,
            text: post.text,
            caption: post.caption,
            location: post.location,
            hashtags: post.hashtags,
            options,
            correctOption: post.correctOption,
            createdAt: post.createdAt,
            updatedAt: post.updatedAt,
            commentCount,
            likeCount,
            // Add totalVotes if you want to match poll/quiz structure
        };
        return NextResponse.json({ data: { status: true, post: responsePost } });
    } catch (error: any) {
        console.error(error);
        return NextResponse.json({ data: { status: false, message: error.message } }, { status: 500 });
    }
}
