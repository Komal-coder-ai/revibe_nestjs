// Swagger documentation for this endpoint
export const swagger = {
  paths: {
    "/api/post/create": {
      post: {
        tags: ["Post"],
        summary: "Create a new post",
        requestBody: {
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreatePost" },
              example: {
                userId: "<user_id>",
                type: "master",
                text: "What's your favorite way to share? #fun #vote",
                caption: "Choose your favorite!",
                location: "Online",
                taggedUsers: ["<user_id>"],
                media: [
                  {
                    imageUrl: "https://example.com/image.jpg",
                    thumbUrl: "https://example.com/thumb.jpg",
                    type: "image/jpeg",
                    width: "1000",
                    height: "800",
                    orientation: "landscape",
                    format: "jpeg"
                  }
                ],
                // For poll/quiz
                options: [
                  { text: "Stories" },
                  { text: "Reels" },
                  { text: "Posts" }
                ],
                correctOption: 1
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Post created",
            content: { "application/json": {} }
          }
        }
      }
    }
  },
  components: {
    schemas: {
      CreatePost: {
        type: "object",
        properties: {
          userId: { type: "string" },
          type: { type: "string", enum: ["image", "video", "text", "carousel", "poll", "quiz", "reel"] },
          media: {
            type: "array",
            items: {
              type: "object",
              properties: {
                imageUrl: { type: "string" },
                thumbUrl: { type: "string" },
                type: { type: "string" },
                width: { type: "string" },
                height: { type: "string" },
                orientation: { type: "string" },
                format: { type: "string" }
              }
            }
          },
          text: { type: "string" },
          caption: { type: "string" },
          location: { type: "string" },
          taggedUsers: { type: "array", items: { type: "string" } },
          options: {
            type: "array",
            items: {
              type: "object",
              properties: {
                text: { type: "string" },
                // isCorrect removed: only one correct answer, use correctOption
              }
            }
          },
          correctOption: { type: "number", description: "For quiz: index of the correct option" },
          pollResults: {
            type: "array",
            items: {
              type: "object",
              properties: {
                optionIndex: { type: "number" },
                count: { type: "number" }
              }
            },
            description: "Poll results: vote counts for each option (poll only)"
          },
          pollVoters: { type: "array", items: { type: "string" }, description: "User IDs who have voted (poll only)" }
        },
        required: ["userId", "type"]
      }
    }
  }
};
import { NextRequest, NextResponse } from 'next/server';
import { connectToDB } from '../../../../lib/mongoose';
import Post from '../../../../models/Post';
import { createPostSchema } from '../validator/schemas';
import { extractHashtags } from '../../../../lib/hashtag';
import Hashtag from '../../../../models/Hashtag';

// POST /api/post/create - Create a new post
export async function POST(req: NextRequest) {
  try {
    await connectToDB();
    const body = await req.json();
    const parse = createPostSchema.safeParse(body);
    if (!parse.success) {
      return NextResponse.json({ data: { status: false, message: 'Validation error', errors: parse.error.errors } }, { status: 400 });
    }
    const { userId, type, media, text, caption, location, taggedUsers, options, correctOption } = parse.data;
    const hashtags = extractHashtags((text || '') + ' ' + (caption || ''));
    // Update hashtag counts in Hashtag collection
    if (hashtags.length > 0) {
      for (const tag of hashtags) {
        await Hashtag.findOneAndUpdate(
          { tag },
          { $inc: { count: 1 } },
          { upsert: true, new: true }
        );
      }
    }
    const post = await Post.create({
      user: userId,
      type,
      media: media || [],
      text: text || '',
      caption: caption || '',
      location: location || '',
      hashtags,
      taggedUsers: taggedUsers || [],
      options: options || [],
      correctOption: correctOption ?? undefined,
      pollResults: [],
    });
    return NextResponse.json({ data: { status: true, message: 'Post created', post } });
  } catch (error) {
    console.error('Error creating post:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
