import { NextRequest, NextResponse } from 'next/server';
import Admin from '../../../../models/Admin';
import { connectToDB } from '../../../../lib/mongoose';

export const swaggerDoc = {
  paths: {
    "/api/admin/logout": {
      post: {
        tags: ["Admin"],
        summary: "Admin logout",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  adminId: { type: "string" }
                },
                required: ["adminId"]
              }
            }
          }
        },
        responses: {
          200: {
            description: "Admin logged out successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        status: { type: "string" },
                        message: { type: "string" }
                      }
                    }
                  }
                }
              }
            }
          },
          404: { description: "Admin not found" }
        }
      }
    }
  }
};

export async function POST(req: NextRequest) {
  try {
    await connectToDB();
    const { adminId } = await req.json();
    const admin = await Admin.findById(adminId);
    if (!admin) {
      return NextResponse.json({ data: { status: 'fail', message: 'Admin not found' } }, { status: 404 });
    }
    // For demo, just return success (no session/token storage)
    return NextResponse.json({
      data: {
        status: 'success',
        message: 'Admin logged out successfully'
      }
    });
  } catch (error) {
    console.log('Error in admin logout:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
