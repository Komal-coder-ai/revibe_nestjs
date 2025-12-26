// Swagger documentation for this endpoint
export const swagger = {
  paths: {
    "/api/post/edit": {
      patch: {
        tags: ["Post"],
        summary: "Edit a post",
        requestBody: {
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UpdatePost" },
              example: {
                postId: "<post_id>",
                type: "master",
                text: "Update: Which do you use most?",
                caption: "Pick one!",
                location: "Everywhere",
                taggedUsers: ["<user_id>"],
                media: [
                  {
                    imageUrl: "https://example.com/image2.jpg",
                    thumbUrl: "https://example.com/thumb2.jpg",
                    type: "image/jpeg",
                    width: "1000",
                    height: "800",
                    orientation: "landscape",
                    format: "jpeg"
                  }
                ],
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
            description: "Post updated",
            content: { "application/json": {} }
          }
        }
      }
    }
  },
  components: {
    schemas: {
      UpdatePost: {
        type: "object",
        properties: {
          postId: { type: "string" },
          text: { type: "string" },
          caption: { type: "string" },
          location: { type: "string" },
          taggedUsers: { type: "array", items: { type: "string" } },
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
        required: ["postId"]
      }
    }
  }
};
import { NextRequest, NextResponse } from 'next/server';
import { connectToDB } from '../../../../lib/mongoose';
import Post from '../../../../models/Post';
import { updatePostSchema } from '../validator/schemas';
import { extractHashtags } from '../../../../lib/hashtag';

// PATCH /api/post/edit - Edit a post
export async function PATCH(req: NextRequest) {
  try {
    await connectToDB();
    const body = await req.json();
    const parse = updatePostSchema.safeParse(body);
    if (!parse.success) {
      return NextResponse.json({ data: { status: false, message: 'Validation error', errors: parse.error.errors } }, { status: 400 });
    }
    const {
      postId,
      text,
      caption,
      location,
      hashtags,
      taggedUsers,
      media,
      options,
      correctOption
    } = parse.data;
    const update: any = {};
    if (typeof text === 'string') update.text = text;
    if (typeof caption === 'string') update.caption = caption;
    if (typeof location === 'string') update.location = location;
    if (Array.isArray(taggedUsers)) update.taggedUsers = taggedUsers;
    if (Array.isArray(media)) update.media = media;
    if (Array.isArray(options)) update.options = options;
    if (typeof correctOption === 'number') update.correctOption = correctOption;
    // Always re-extract hashtags if text/caption/hashtags are updated
    if (typeof text === 'string' || typeof caption === 'string' || Array.isArray(hashtags)) {
      update.hashtags = hashtags || extractHashtags(((text || '') + ' ' + (caption || '')));
    }
    const post = await Post.findByIdAndUpdate(postId, update, { new: true });
    if (!post) return NextResponse.json(
      {
        data: {
          status: false,
          message: 'Post not found'
        }
      },
      { status: 404 });
    return NextResponse.json({
      data:
      {
        status: true,
        message: 'Post updated', post
      }
    });
  } catch (error) {
    console.error('Error updating post:', error);
    const message = (error instanceof Error) ? error.message : 'Internal server error';
    return NextResponse.json({ data: { status: false, message } }, { status: 500 });
  }
}
