// Post Schema for Instagram-like posts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum PostType {
  IMAGE = 'image',
  VIDEO = 'video',
  TEXT = 'text',
  CAROUSEL = 'carousel',
  QUIZ = 'quiz',
  POLL = 'poll',
}

export class MediaItem {
  @Prop({ required: true })
  url: string;

  @Prop({ required: true })
  thumbUrl: string;

  @Prop({ required: true, enum: ['image', 'video'] })
  type: string;

  @Prop()
  width?: number;

  @Prop()
  height?: number;

  @Prop()
  duration?: number; // for videos in seconds

  @Prop()
  format?: string; // image/jpeg, video/mp4, etc.
}

export class Location {
  @Prop({ required: true })
  name: string;

  @Prop()
  address?: string;

  @Prop()
  latitude?: number;

  @Prop()
  longitude?: number;
}

@Schema({ timestamps: true })
export class Post extends Document {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId: Types.ObjectId;

  @Prop({ required: true, enum: PostType })
  type: PostType;

  @Prop({ default: '' })
  caption: string;

  @Prop({ type: [String], default: [] })
  options?: string[]; // For poll/quiz

  @Prop()
  correctOptionIndex?: number; // For quiz only

  @Prop({ type: [String], default: [] })
  hashtags: string[]; // Extracted from caption, stored without # symbol

  @Prop({ type: [MediaItem], default: [] })
  media: MediaItem[]; // For images, videos, carousel

  @Prop({ type: Location })
  location?: Location;

  @Prop({ type: [Types.ObjectId], ref: 'User', default: [] })
  taggedUsers: Types.ObjectId[]; // Users tagged in the post

  @Prop({ default: 0 })
  likesCount: number;

  @Prop({ default: 0 })
  commentsCount: number;

  @Prop({ default: 0 })
  sharesCount: number;

  @Prop({ default: 0 })
  viewsCount: number; // For video posts

  @Prop({ default: false })
  commentsDisabled: boolean;

  @Prop({ default: false })
  likesHidden: boolean;

  @Prop({ default: false })
  isEdited: boolean;

  @Prop()
  editedAt?: Date;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop()
  deletedAt?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

export const PostSchema = SchemaFactory.createForClass(Post);

// Indexes for better query performance
PostSchema.index({ userId: 1, createdAt: -1 });
PostSchema.index({ hashtags: 1 });
PostSchema.index({ isDeleted: 1 });
PostSchema.index({ createdAt: -1 });
