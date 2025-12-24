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
                  refreshToken: { type: "string", example: "<refresh_token_here>" }
                },
                required: ["refreshToken"]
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
    const { refreshToken } = await req.json();
    let decoded: any;
    try {
      decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET!);
    } catch (err) {
      return NextResponse.json({ data: { status: 'fail', message: 'Invalid refresh token' } }, { status: 401 });
    }
    const adminId = decoded.adminId;
    const admin = await Admin.findById(adminId);
    if (!admin) {
      return NextResponse.json({ data: { status: 'fail', message: 'Admin not found' } }, { status: 404 });
    }
    if (!admin.refreshToken || admin.refreshToken !== refreshToken) {
      return NextResponse.json({ data: { status: 'fail', message: 'Invalid refresh token' } }, { status: 401 });
    }
    const accessToken = jwt.sign({ adminId: admin._id, role: admin.role }, process.env.ACCESS_TOKEN_SECRET!, { expiresIn: '2h' });
    const newRefreshToken = jwt.sign({ adminId: admin._id, role: admin.role }, process.env.REFRESH_TOKEN_SECRET!, { expiresIn: '7d' });
    admin.refreshToken = newRefreshToken;
    await admin.save();
    return NextResponse.json({
      data: {
        status: 'success',
        message: 'Token refreshed successfully',
        accessToken,
        refreshToken: newRefreshToken
      }
    });
  } catch (error) {
    console.log('Error in admin refresh:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
