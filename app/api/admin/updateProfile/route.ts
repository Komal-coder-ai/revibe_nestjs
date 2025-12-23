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
                  username: { type: "string" },
                  email: { type: "string" }
                }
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
                            username: { type: "string" },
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
          404: { description: "Admin not found" }
        }
      }
    }
  }
};

export async function PUT(req: NextRequest) {
  try {
    await connectToDB();
    const { username, email } = await req.json();
    // For demo, update first admin
    const admin = await Admin.findOne();
    if (!admin) {
      return NextResponse.json({ data: { status: 'fail', message: 'Admin not found' } }, { status: 404 });
    }
    admin.username = username || admin.username;
    admin.email = email || admin.email;
    await admin.save();
    return NextResponse.json({
      data: {
        status: 'success',
        message: 'Admin profile updated successfully',
        admin: {
          _id: admin._id,
          username: admin.username,
          email: admin.email,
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
