// User schema for social media app with Aadhaar verification
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class User extends Document {
  // Authentication fields
  @Prop({ default: '' })
  countryCode: string;

  @Prop({ index: true, default: '' })
  phone: string;

  @Prop({ index: true, default: null })
  email?: string;

  @Prop({ index: true, default: null })
  aadhaar?: string;

  @Prop({ default: null })
  otp?: string;

  @Prop({ default: null })
  otpExpiresAt?: Date;

  // Profile fields
  @Prop({ index: true, default: null })
  username?: string;

  @Prop({ default: null })
  name?: string;

  @Prop({ default: null })
  bio?: string;

  // @Prop({
  //   type: {
  //     imageUrl: { type: String, default: '' },
  //     thumbUrl: { type: String, trim: true, default: '' },
  //     type: { type: String, trim: true, default: '' },
  //     width: { type: String, trim: true, default: '' },
  //     height: { type: String, trim: true, default: '' },
  //     orientation: { type: String, trim: true, default: '' },
  //     format: { type: String, trim: true, default: '' },
  //   },
  // })
  // profileImage?: {
  //   imageUrl: string;
  //   thumbUrl: string;
  //   type: string;
  //   width: string;
  //   height: string;
  //   orientation: string;
  //   format: string;
  // };

  @Prop({ type: String, default: null })
  profileImage: string;


  @Prop({ default: null })
  referralCode?: string;

  @Prop({ default: null })
  referredBy?: string;

  // Account status
  @Prop({ default: false })
  isVerified: boolean;

  @Prop({ default: false })
  isProfileComplete: boolean;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop({ default: false })
  isDemoUser: boolean;

  @Prop({ default: false })
  isPrivate: boolean;

  // Security  fields
  @Prop({ default: 0 })
  failedLoginAttempts: number;

  @Prop({ default: null })
  lockUntil?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
UserSchema.index({ countryCode: 1, phone: 1 });
UserSchema.index({ email: 1 });
UserSchema.index({ username: 1 });
UserSchema.index({ aadhaar: 1 });
