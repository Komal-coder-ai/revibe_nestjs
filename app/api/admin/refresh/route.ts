import { NextRequest, NextResponse } from 'next/server';
import Admin from '../../../../models/Admin';
import { connectToDB } from '../../../../lib/mongoose';
import jwt from 'jsonwebtoken';

export const swaggerDoc = {
  paths: {
    "/api/admin/refresh": {
      post: {
        tags: ["Admin"],
        summary: "Refresh admin access token",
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
            description: "Token refreshed successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        status: { type: "string" },
                        message: { type: "string" },
                        accessToken: { type: "string" }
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
    const accessToken = jwt.sign({ adminId: admin._id, role: admin.role }, process.env.JWT_SECRET!, { expiresIn: '2h' });
    return NextResponse.json({
      data: {
        status: 'success',
        message: 'Token refreshed successfully',
        accessToken
      }
    });
  } catch (error) {
    console.log('Error in admin refresh:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
