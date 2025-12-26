import { NextRequest, NextResponse } from 'next/server';
import { connectToDB } from '../../../../lib/mongoose';
import Like from '../../../../models/Like';
import User from '../../../../models/User';
import { likeTargetSchema } from '../validator/schemas';
import { requireAuth } from '../../../../lib/authMiddleware';
import { verifyAccessToken } from '../../../../lib/jwt';

// Swagger documentation for this endpoint
export const swagger = {
    openapi: '3.0.0',
    info: { title: 'Like Target', version: '1.0.0' },
    paths: {
        '/api/like/target': {
            post: {
                tags: ['Like'],
                summary: 'Like or unlike a post or comment',
                requestBody: {
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/LikeTarget' },
                            example: { userId: '<user_id>', targetId: '<target_id>', targetType: 'post', action: 1 }
                        }
                    }
                },
                responses: {
                    '200': { description: 'Success', content: { 'application/json': {} } },
                    '409': { description: 'Already liked or not found', content: { 'application/json': {} } }
                }
            }
        }
    },
    components: {
        schemas: {
            LikeTarget: {
                type: 'object',
                properties: {
                    userId: { type: 'string', description: 'User ID (from frontend)' },
                    targetId: { type: 'string', description: 'ID of post or comment to like/unlike' },
                    targetType: { type: 'string', enum: ['post', 'comment'], description: 'Type of target' },
                    action: { type: 'integer', enum: [1, 0], description: 'Action to perform (1=like, 0=unlike)' }
                },
                required: ['userId', 'targetId', 'targetType', 'action']
            }
        }
    }
};

export async function POST(req: NextRequest) {
    try {
        await connectToDB();
        const body = await req.json();
        const parse = likeTargetSchema.safeParse(body);
        if (!parse.success) {
            return NextResponse.json({ data: { status: false, message: 'Validation error', errors: parse.error.errors } }, { status: 400 });
        }
        const { userId, targetId, targetType, action } = parse.data;
        // Validate user existence
        const userExists = await User.findById(userId);
        if (!userExists) {
            return NextResponse.json({ data: { status: false, message: 'User not found' } }, { status: 404 });
        }
        if (action === 1) {
            // Upsert: if exists and isDeleted:true, set isDeleted:false; else create
            const like = await Like.findOneAndUpdate(
                { user: userId, targetId, targetType },
                { $set: { isDeleted: false } },
                { upsert: true, new: true }
            );
            return NextResponse.json({ data: { status: true, message: 'Liked' } });
        } else if (action === 0) {
            // Set isDeleted:true if exists
            const like = await Like.findOneAndUpdate(
                { user: userId, targetId, targetType, isDeleted: false },
                { $set: { isDeleted: true } },
                { new: true }
            );
            if (!like) {
                return NextResponse.json({ data: { status: false, message: 'Like not found or already unliked' } }, { status: 409 });
            }
            return NextResponse.json({ data: { status: true, message: 'Unliked' } });
        } else {
            return NextResponse.json({ data: { status: false, message: 'Invalid action' } }, { status: 400 });
        }
    } catch (error) {
        return NextResponse.json({ data: { status: false, message: (error as Error).message } }, { status: 500 });
    }
}
