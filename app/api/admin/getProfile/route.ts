import { NextRequest, NextResponse } from 'next/server';
import Admin from '../../../../models/Admin';
import { connectToDB } from '../../../../lib/mongoose';
import jwt from 'jsonwebtoken';

export const swaggerDoc = {
  paths: {
    "/api/admin/getProfile": {
      get: {
        tags: ["Admin"],
        summary: "Get admin profile",
        parameters: [
          {
            name: "adminId",
            in: "query",
            required: true,
            schema: { type: "string" },
            description: "Admin ID",
            example: "656e8b2e2f8b9c001f8e4b1a"
          }
        ],
        responses: {
          200: {
            description: "Admin profile fetched successfully",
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
                        admin: {
                          type: "object",
                          properties: {
                            _id: { type: "string" },
                            name: { type: "string" },
                            email: { type: "string" },
                            role: { type: "string" },
                            isActive: { type: "boolean" }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          400: { description: "adminId is required" },
          404: { description: "Admin not found" }
        }
      }
    }
  }
};

export async function GET(req: NextRequest) {
  try {
    await connectToDB();
    const { searchParams } = new URL(req.url);
    let adminId = searchParams.get('adminId');
    if (!adminId) {
      // Try to get adminId from JWT in Authorization header
      const authHeader = req.headers.get('authorization') || req.headers.get('Authorization');
      const token = authHeader?.split(' ')[1];
      if (token && process.env.ACCESS_TOKEN_SECRET) {
        try {
          const decoded: any = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
          adminId = decoded.adminId;
        } catch (e) {
          return NextResponse.json({ data: { status: false, message: 'Invalid token' } }, { status: 401 });
        }
      }
    }
    if (!adminId) {
      return NextResponse.json({ data: { status: 'fail', message: 'adminId is required' } }, { status: 400 });
    }
    const admin = await Admin.findById(adminId);
    if (!admin) {
      return NextResponse.json({ data: { status: 'fail', message: 'Admin not found' } }, { status: 404 });
    }
    return NextResponse.json({
      data: {
        status: 'success',
        message: 'Admin profile fetched successfully',
        admin: {
          _id: admin._id,
          name: admin.name,
          email: admin.email,
          mobile: admin.mobile,
          countryCode: admin.countryCode,
          role: admin.role,
          isActive: admin.isActive
        }
      }
    });
  } catch (error) {
    console.log('Error in get admin profile:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
