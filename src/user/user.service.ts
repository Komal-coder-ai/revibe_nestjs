
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../auth/schemas/user.schema';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UserProfileResponseDto } from './dto/user-response.dto';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async getPublicProfile(userId: string): Promise<{ data: { status: boolean; message: string; userId?: string; username?: string; name?: string; bio?: string; profileImage?: any; isVerified?: boolean; isProfileComplete?: boolean; isDemoUser?: boolean; createdAt?: any; } }> {
    try {
      const user = await this.userModel.findOne({ _id: userId, isDeleted: false });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Only return public fields
      return {
        data: {
          status: true,
          message: 'Public profile retrieved successfully',
          userId: user._id.toString(),
          username: user.username,
          name: user.name,
          bio: user.bio,
          profileImage: user.profileImage,

          isVerified: user.isVerified,
          isProfileComplete: user.isProfileComplete,
          isDemoUser: user.isDemoUser,
          createdAt: (user as any).createdAt,
        },
      };
    } catch (error) {
      return {
        data: {
          status: false,
          message: error.message,
        },
      };
    }
  }

  async getProfile(userId: string): Promise<{ data: { status: boolean; message: string; userId?: string; countryCode?: string; phone?: string; email?: string; username?: string; name?: string; bio?: string; profileImage?: any; referralCode?: string; referredBy?: string; isVerified?: boolean; isProfileComplete?: boolean; isDemoUser?: boolean; createdAt?: any; updatedAt?: any } }> {
    try {
      const user = await this.userModel.findOne({ _id: userId, isDeleted: false });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (user.isDeleted) {
        throw new NotFoundException('User account has been deleted');
      }

      return {
        data: {
          status: true,
          message: 'Profile retrieved successfully',
          userId: user._id.toString(),
          countryCode: user.countryCode,
          phone: user.phone,
          email: user.email,
          username: user.username,
          name: user.name,
          bio: user.bio,
          profileImage: user.profileImage,

          referralCode: user.referralCode,
          referredBy: user.referredBy,
          isVerified: user.isVerified,
          isProfileComplete: user.isProfileComplete,
          isDemoUser: user.isDemoUser,
          createdAt: (user as any).createdAt,
          updatedAt: (user as any).updatedAt,
        },
      };
    } catch (error) {
      return {
        data: {
          status: false,
          message: error.message,
        },
      };
    }
  }

  async updateProfile(
    userId: string,
    updateProfileDto: UpdateProfileDto,
  ): Promise<{ data: { status: boolean; message: string; userId?: string; countryCode?: string; phone?: string; email?: string; username?: string; name?: string; bio?: string; profileImage?: any; referralCode?: string; referredBy?: string; isVerified?: boolean; isProfileComplete?: boolean; isDemoUser?: boolean; createdAt?: any; updatedAt?: any } }> {
    try {
      const user = await this.userModel.findOne({ _id: userId, isDeleted: false });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (user.isDeleted) {
        throw new BadRequestException('User account has been deleted');
      }

      // Check if username is being updated and already exists
      if (updateProfileDto.username && updateProfileDto.username !== user.username) {
        const existingUsername = await this.userModel.findOne({
          username: updateProfileDto.username,
          isDeleted: false,
        });
        if (existingUsername && existingUsername._id.toString() !== userId) {
          throw new ConflictException('Username already taken');
        }
      }

      // Check if email is being updated and already exists
      if (updateProfileDto.email && updateProfileDto.email !== user.email) {
        const existingEmail = await this.userModel.findOne({
          email: updateProfileDto.email,
          isDeleted: false,
        });
        if (existingEmail && existingEmail._id.toString() !== userId) {
          throw new ConflictException('Email already registered');
        }
      }

      // Update user profile
      const updatedUser = await this.userModel.findByIdAndUpdate(
        userId,
        { ...updateProfileDto },
        { new: true },
      );

      if (!updatedUser) {
        throw new NotFoundException('User not found after update');
      }

      return {
        data: {
          status: true,
          message: 'Profile updated successfully',
          userId: updatedUser._id.toString(),
          countryCode: updatedUser.countryCode,
          phone: updatedUser.phone,
          email: updatedUser.email,
          username: updatedUser.username,
          name: updatedUser.name,
          bio: updatedUser.bio,

          referralCode: updatedUser.referralCode,
          referredBy: updatedUser.referredBy,
          isVerified: updatedUser.isVerified,
          isProfileComplete: updatedUser.isProfileComplete,
          isDemoUser: updatedUser.isDemoUser,
          createdAt: (updatedUser as any).createdAt,
          updatedAt: (updatedUser as any).updatedAt,
        },
      };
    } catch (error) {
      return {
        data: {
          status: false,
          message: error.message,
        },
      };
    }
  }
}
