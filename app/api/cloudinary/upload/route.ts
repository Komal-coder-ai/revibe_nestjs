// Swagger documentation for this endpoint
export const swagger = {
    paths: {
        "/api/cloudinary/upload": {
            post: {
                tags: ["Cloudinary"],
                summary: "Upload image or video to Cloudinary",
                requestBody: {
                    content: {
                        "multipart/form-data": {
                            schema: {
                                type: "object",
                                properties: {
                                    file: { type: "string", format: "binary" },
                                    folder: { type: "string", example: "uploads" }
                                },
                                required: ["file"]
                            }
                        }
                    }
                },
                responses: {
                    "200": {
                        description: "File uploaded successfully",
                        content: { "application/json": {} }
                    }
                }
            }
        }
    }
};



import { NextRequest, NextResponse } from 'next/server';
import cloudinary from '@/lib/cloudinary';

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get('file');
        if (!file || !(file instanceof File)) {
            return NextResponse.json({ success: false, message: 'No file uploaded' }, { status: 400 });
        }
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const publicId = `image_${Date.now()}`;
        const result = await new Promise((resolve, reject) => {
            cloudinary.uploader.upload_stream(
                { folder: 'uploads', public_id: publicId },
                (error, result) => {
                    if (error) return reject(error);
                    resolve(result);
                }
            ).end(buffer);
        });
        return NextResponse.json({ success: true, url: (result as any).secure_url });
    } catch (error: any) {
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }
}
