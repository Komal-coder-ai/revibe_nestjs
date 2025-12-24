import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import Admin from '../../../../models/Admin';

export const swaggerDoc = {
    paths: {
        "/api/admin/verify": {
            post: {
                tags: ["Admin"],
                summary: "Verify admin OTP",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                properties: {
                                      countryCode: { type: "string", example: "+91" },
                                      mobile: { type: "string", example: "1234567891" },
                                      otp: { type: "string", example: "1234" },
                                      role: { type: "string", example: "admin", default: "admin" }
                                },
                                required: ["countryCode", "mobile", "otp", "role"]
                            }
                        }
                    }
                },
                responses: {
                    200: {
                        description: "OTP verified successfully",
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
                                                accessToken: { type: "string" }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    401: {
                        description: "Invalid OTP or unauthorized"
                    }
                }
            }
        }
    }
};

export async function POST(req: NextRequest) {
    try {
        const { countryCode, mobile, otp, role } = await req.json();
        if (countryCode !== '+91' || mobile !== '1234567891' || role !== 'admin') {
            return NextResponse.json(
                {
                    data:
                    {
                        status: false,
                        message: 'Unauthorized'
                    }
                }, { status: 401 });
        }
        const admin = await Admin.findOne({ countryCode, mobile });
        if (!admin || !admin.otp || admin.otp !== otp) {
            return NextResponse.json(
                {
                    data: {
                        status: false,
                        message: 'Invalid OTP'
                    }
                },
                { status: 401 });
        }
                // OTP matched, generate JWTs
                const accessToken = jwt.sign(
                    { adminMobile: mobile, role: 'admin', adminId: admin._id },
                    process.env.ACCESS_TOKEN_SECRET!,
                    { expiresIn: '2h' }
                );
                const refreshToken = jwt.sign(
                    { adminMobile: mobile, role: 'admin', adminId: admin._id },
                    process.env.REFRESH_TOKEN_SECRET!,
                    { expiresIn: '7d' }
                );
                // Store refreshToken and clear OTP after use
                admin.otp = '';
                admin.refreshToken = refreshToken;
                await admin.save();
                return NextResponse.json({
                    data: {
                        status: true,
                        message: 'OTP verified',
                        accessToken,
                        refreshToken,
                        adminId: admin._id
                    }
                });
    } catch (error) {
        console.log(error);
        const message = (error instanceof Error) ? error.message : 'Internal server error';
        return NextResponse.json({ data: { status: false, message } }, { status: 500 });
    }
}
