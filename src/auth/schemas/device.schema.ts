// Device schema for tracking user devices and IPs
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Device extends Document {
  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  deviceId: string; // Unique device identifier (e.g., UUID)

  @Prop({ required: true })
  ip: string;

  @Prop({ default: null })
  refreshToken?: string;

  @Prop({ default: false })
  isLoggedOut: boolean;
}

export const DeviceSchema = SchemaFactory.createForClass(Device);
DeviceSchema.index({ userId: 1 });
DeviceSchema.index({ deviceId: 1 });
