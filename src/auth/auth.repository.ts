// AuthRepository for user management
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';

@Injectable()
export class AuthRepository {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
  ) {}

  // User operations
  async createUser(userData: Partial<User>): Promise<User> {
    const user = new this.userModel(userData);
    return user.save();
  }

  async findUserByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email, isDeleted: false }).exec();
  }

  async findUserByPhone(countryCode: string, phone: string): Promise<User | null> {
    return this.userModel.findOne({ countryCode, phone, isDeleted: false }).exec();
  }

  async findUserByAadhaar(aadhaar: string): Promise<User | null> {
    return this.userModel.findOne({ aadhaar, isDeleted: false }).exec();
  }

  async findUserByUsername(username: string): Promise<User | null> {
    return this.userModel.findOne({ username, isDeleted: false }).exec();
  }

  async findUserByReferralCode(referralCode: string): Promise<User | null> {
    return this.userModel.findOne({ referralCode, isDeleted: false }).exec();
  }

  async findUserById(userId: string): Promise<User | null> {
    return this.userModel.findById(userId).exec();
  }

  async updateUser(userId: string, updateData: Partial<User>): Promise<User | null> {
    return this.userModel
      .findByIdAndUpdate(userId, updateData, { new: true })
      .exec();
  }

  async incrementFailedLoginAttempts(userId: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, {
      $inc: { failedLoginAttempts: 1 },
    });
  }

  async resetFailedLoginAttempts(userId: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, {
      failedLoginAttempts: 0,
      lockUntil: null,
    });
  }

  async lockAccount(userId: string, lockDuration: number): Promise<void> {
    const lockUntil = new Date(Date.now() + lockDuration);
    await this.userModel.findByIdAndUpdate(userId, { lockUntil });
  }
}
