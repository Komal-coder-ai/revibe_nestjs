import { NextRequest, NextResponse } from 'next/server';
import Admin from '../../../../models/Admin';
import { generateOTP } from '../../../../lib/otp';
import { connectToDB } from '../../../../lib/mongoose';

export const swaggerDoc = {
  paths: {
    "/api/admin/login": {
      post: {
        tags: ["Admin"],
        summary: "Admin login (OTP)",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  countryCode: { type: "string", example: "+91" },
                  mobile: { type: "string", example: "1234567891" },
                  role: { type: "string", example: "admin", default: "admin" }
                },
                required: ["countryCode", "mobile", "role"]
              }
            }
          }
        },
        responses: {
          200: {
            description: "OTP sent successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        status: { type: "boolean" },
                        message: { type: "string" },
                        otp: { type: "string" }
                      }
                    }
                  }
                }
              }
            }
          },
          401: {
            description: "Unauthorized"
          },
          404: {
            description: "Admin not found"
          }
        }
      }
    }
  }
};

export const POST = async (req: NextRequest) => {
  try {
    await connectToDB();
    const { countryCode, mobile, role } = await req.json();
    if (countryCode !== '+91' || mobile !== '1234567891' || role !== 'admin') {
      return NextResponse.json({ data: { status: false, message: 'Unauthorized' } }, { status: 401 });
    }

    const otp = generateOTP(4);
    let admin = await Admin.findOne({ countryCode, mobile });
    if (!admin) {
      admin = await Admin.create({
        otp,
        countryCode,
        mobile,
      });
    } else {
      admin.otp = otp;
      await admin.save();
    }
    return NextResponse.json({ data: { status: true, message: 'OTP sent successfully', otp } });
  } catch (error) {
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
};
