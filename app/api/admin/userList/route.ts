export const swaggerDoc = {
  paths: {
    "/api/admin/userList": {
      get: {
        tags: ["Admin"],
        summary: "Get paginated list of users",
        parameters: [
          {
            name: "page",
            in: "query",
            required: false,
            schema: { type: "integer", default: 1 },
            description: "Page number"
          },
          {
            name: "limit",
            in: "query",
            required: false,
            schema: { type: "integer", default: 10 },
            description: "Number of users per page"
          }
        ],
        responses: {
          200: {
            description: "Paginated user list",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        status: { type: "boolean" },
                        users: {
                          type: "array",
                          items: {
                            type: "object",
                            properties: {
                              _id: { type: "string" },
                              name: { type: "string" },
                              email: { type: "string" },
                              username: { type: "string" },
                              countryCode: { type: "string" },
                              mobile: { type: "string" },
                              aadhar: { type: "string" },
                              bio: { type: "string" },
                              isVerified: { type: "boolean" },
                              userType: { type: "string" },
                              referralCode: { type: "string" },
                              referredBy: { type: "string" },
                              profileImage: {
                                type: "array",
                                items: {
                                  type: "object",
                                  properties: {
                                    imageUrl: { type: "string" },
                                    thumbUrl: { type: "string" }
                                  }
                                }
                              },
                              createdAt: { type: "string", format: "date-time" }
                            }
                          }
                        },
                        total: { type: "integer" },
                        page: { type: "integer" },
                        limit: { type: "integer" },
                        totalPages: { type: "integer" }
                      }
                    }
                  }
                }
              }
            }
          },
          500: { description: "Server error" }
        }
      }
    }
  }
};

import { NextRequest, NextResponse } from 'next/server';
import User from '@/models/User';
import { connectToDB } from '@/lib/mongoose';

export async function GET(req: NextRequest) {
  await connectToDB();
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '10', 10);
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-password')
      .lean(),
    User.countDocuments({})
  ]);

  return NextResponse.json({
    data: {
      status: true,
      users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  });
}
