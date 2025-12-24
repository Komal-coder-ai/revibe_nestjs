import { NextRequest, NextResponse } from 'next/server';
import Admin from '../../../../models/Admin';
import { connectToDB } from '../../../../lib/mongoose';

export const swaggerDoc = {
  paths: {
    "/api/admin/updateProfile": {
      put: {
        tags: ["Admin"],
        summary: "Update admin profile",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  adminId: { type: "string", example: "656e8b2e2f8b9c001f8e4b1a" },
                  name: { type: "string", example: "Admin User" },
                  email: { type: "string", example: "admin@example.com" },
                  countryCode: { type: "string", example: "+91" },
                  mobile: { type: "string", example: "1234567891" }
                },
                required: ["adminId"]
              }
            }
          }
        },
        responses: {
          200: {
            description: "Admin profile updated successfully",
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
                            name: { type: "string", example: "Admin User" },
                            email: { type: "string", example: "admin@example.com" },
                            countryCode: { type: "string", example: "+91" },
                            mobile: { type: "string", example: "1234567891" },
                            role: { type: "string", example: "admin" },
                            isActive: { type: "boolean", example: true }
                          }
                        }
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

export async function PUT(req: NextRequest) {
  try {
    await connectToDB();
    const { adminId, name, email, countryCode, mobile } = await req.json();
    if (!adminId) {
      return NextResponse.json({ data: { status: 'fail', message: 'adminId is required' } }, { status: 400 });
    }
    const admin = await Admin.findById(adminId);
    if (!admin) {
      return NextResponse.json({ data: { status: 'fail', message: 'Admin not found' } }, { status: 404 });
    }
    if (name !== undefined) admin.name = name;
    if (email !== undefined) admin.email = email;
    if (countryCode !== undefined) admin.countryCode = countryCode;
    if (mobile !== undefined) admin.mobile = mobile;
    await admin.save();
    return NextResponse.json({
      data: {
        status: 'success',
        message: 'Admin profile updated successfully',
        admin: {
          _id: admin._id,
          name: admin.name,
          email: admin.email,
          countryCode: admin.countryCode,
          mobile: admin.mobile,
          role: admin.role,
          isActive: admin.isActive
        }
      }
    });
  } catch (error) {
    console.log('Error in update admin profile:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
