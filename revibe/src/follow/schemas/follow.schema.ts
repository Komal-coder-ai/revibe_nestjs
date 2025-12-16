// Follow schema for Instagram-like follow system
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export enum FollowStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
}

@Schema({ timestamps: true })
export class Follow extends Document {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', index: true })
  followerId: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', index: true })
  followingId: MongooseSchema.Types.ObjectId;

  @Prop({ type: String, enum: FollowStatus, default: FollowStatus.ACCEPTED })
  status: FollowStatus;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop({ default: null })
  deletedAt?: Date;
}

export const FollowSchema = SchemaFactory.createForClass(Follow);

// Compound indexes for efficient queries
FollowSchema.index({ followerId: 1, followingId: 1 }, { unique: true });
FollowSchema.index({ followerId: 1, status: 1, isDeleted: 1 });
FollowSchema.index({ followingId: 1, status: 1, isDeleted: 1 });
FollowSchema.index({ status: 1, isDeleted: 1 });
