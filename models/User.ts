import mongoose, { Schema } from 'mongoose';

const UserSchema = new Schema(
  {
    countryCode: { type: String },
    mobile: { type: String, index: true },
    aadhar: { type: String, default: '', index: true },
    name: { type: String, default: '' },
    username: { type: String, default: '' },
    email: { type: String, default: '' },
    bio: { type: String, default: '' },
    profileImage: { type: String, default: '' },
    isVerified: { type: Boolean, default: false },
    otp: { type: String, default: '' },
    otpExpiresAt: { type: Date, default: null },
    refreshToken: { type: String, default: '' },
    expiresAt: { type: Date, default: null },
    userType: { type: String, enum: ['original', 'demo'], default: 'original' },
    deviceId: { type: String, default: '' },
    referralCode: { type: String, default: '' },
    referredBy: { type: Schema.Types.ObjectId, ref: 'User', default: null }
  },
  { timestamps: true }
);

const User = (mongoose.models.User as mongoose.Model<any>) || mongoose.model('User', UserSchema);
export default User;
