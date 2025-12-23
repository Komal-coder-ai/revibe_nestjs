// Accept/reject follow request API
import { NextRequest, NextResponse } from 'next/server';
// JWT import removed
import { connectToDB } from '../../../../lib/mongoose';
import Follow from '../../../../models/Follow';
import { followRequestActionSchema } from '../validator/schemas';

export async function PATCH(req: NextRequest) {
    try {
        // JWT and authorization header removed: public access
        await connectToDB();
        const body = await req.json();
        const parse = followRequestActionSchema.safeParse(body);
        if (!parse.success) return NextResponse.json({ data: { status: false, message: 'Validation error', errors: parse.error.errors } }, { status: 400 });
        const { requestId, action, userId } = parse.data;
        const follow = await Follow.findById(requestId);
        if (!follow || follow.status !== 'pending' || follow.isDeleted) {
            return NextResponse.json({ data: { status: false, message: 'Request not found' } }, { status: 404 });
        }
        // Only the user being followed can accept/reject
        if (follow.following.toString() !== userId) {
            return NextResponse.json({ data: { status: false, message: 'Unauthorized: userId does not match the follow target' } }, { status: 403 });
        }
        if (action === "1") {
            follow.status = "accepted";
            await follow.save();
            return NextResponse.json({ data: { status: true, message: "Request accepted" } });
        } else if (action === "2") {
            follow.status = "rejected";
            await follow.save();
            return NextResponse.json({ data: { status: true, message: "Request rejected" } });
        } else {
            return NextResponse.json({ data: { status: false, message: "Invalid action" } }, { status: 400 });
        }
    } catch (error) {
        console.log('Error in accepting/rejecting follow request:', error);
        const message = (error instanceof Error) ? error.message : 'Internal server error';
        return NextResponse.json({ data: { status: false, message } }, { status: 500 });
    }
}

// Swagger documentation for this endpoint
export const swagger = {
    openapi: "3.0.0",
    info: {
        title: "Accept/Reject Follow Request",
        version: "1.0.0"
    },
    // JWT security removed
    paths: {
        "/api/follow/request": {
            patch: {
                tags: ["Follow"],
                summary: "Accept or reject a follow request",
                requestBody: {
                    content: {
                        "application/json": {
                            schema: { "$ref": "#/components/schemas/FollowRequestAction" },
                            example: { requestId: "request_id_here", action: "1", userId: "user_id_here" } // 1=accept, 2=reject
                        }
                    }
                },
                responses: {
                    "200": {
                        description: "Request accepted or rejected",
                        content: {
                            "application/json": {
                                schema: { "$ref": "#/components/schemas/DefaultResponse" }
                            }
                        }
                    }
                }
            }
        }
    },
    components: {
        securitySchemes: {
            // bearerAuth removed
        },
        schemas: {
            FollowRequestAction: {
                type: "object",
                properties: {
                    requestId: { type: "string" },
                    action: { type: "string", enum: ["1", "2"], description: "1 = accept, 2 = reject" },
                    userId: { type: "string", description: "ID of the user performing the action (must match the follow target)" }
                },
                required: ["requestId", "action", "userId"]
            },
            DefaultResponse: {
                type: "object",
                properties: {
                    data: {
                        type: "object",
                        properties: {
                            status: { type: "boolean" },
                            message: { type: "string" }
                        },
                        required: ["status", "message"]
                    }
                },
                required: ["data"]
            }
        }
    }
};
