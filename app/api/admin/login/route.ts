import { NextRequest, NextResponse } from 'next/server';
import Admin from '../../../../models/Admin';
import { connectToDB } from '../../../../lib/mongoose';
import jwt from 'jsonwebtoken';

export const swaggerDoc = {
  paths: {
    "/api/admin/login": {
      post: {
        tags: ["Admin"],
        summary: "Admin login",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  username: { type: "string" },
                  password: { type: "string" }
                },
                required: ["username", "password"]
              }
            }
          }
        },
        responses: {
          200: {
            description: "Admin login successful",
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
                        adminId: { type: "string" },
                        accessToken: { type: "string" }
                      }
                    }
                  }
                }
              }
            }
          },
          401: {
            description: "Invalid credentials"
          }
        }
      }
    }
  }
};

export async function POST(req: NextRequest) {
  try {
    await connectToDB();
    const { username, password } = await req.json();
    const admin = await Admin.findOne({ username });
    if (!admin || admin.password !== password) {
      return NextResponse.json({ data: { status: 'fail', message: 'Invalid credentials' } }, { status: 401 });
    }
    const accessToken = jwt.sign({ adminId: admin._id, role: admin.role }, process.env.JWT_SECRET!, { expiresIn: '2h' });
    return NextResponse.json({
      data: {
        status: 'success',
        message: 'Admin login successful',
        adminId: admin._id,
        accessToken
      }
    });
  } catch (error) {
    console.log('Error in admin login:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
