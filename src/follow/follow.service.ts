// Follow Service
import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Follow, FollowStatus } from './schemas/follow.schema';
import { User } from '../auth/schemas/user.schema';
import {
  FollowUserDto,
  UnfollowUserDto,
  AcceptFollowRequestDto,
  RejectFollowRequestDto,
  RemoveFollowerDto,
}  from './dto/follow.dto';

@Injectable()
export class FollowService {
  constructor(
    @InjectModel(Follow.name) private followModel: Model<Follow>,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {}

  // Follow a user
  async followUser(followerId: string, followUserDto: FollowUserDto) {
    try {
      const { followingId } = followUserDto;

      // Validate: Cannot follow yourself
      if (followerId === followingId) {
        throw new BadRequestException('You cannot follow yourself');
      }

      // Check if target user exists
      const targetUser = await this.userModel.findOne({ _id: followingId, isDeleted: false });
      if (!targetUser) {
        throw new NotFoundException('User not found');
      }

      if (targetUser.isDeleted) {
        throw new NotFoundException('User account has been deleted');
      }

      // Check if already following
      const existingFollow = await this.followModel.findOne({
        followerId,
        followingId,
        isDeleted: false,
      } as any);
      if (existingFollow) {
        if (existingFollow.status === FollowStatus.PENDING) {
          return {
            data: {
              status: true,
              message: 'Follow request already sent',
              followStatus: FollowStatus.PENDING,
            },
          };
        }
        if (existingFollow.status === FollowStatus.ACCEPTED) {
          return {
            data: {
              status: true,
              message: 'You are already following this user',
              followStatus: FollowStatus.ACCEPTED,
            },
          };
        }
      }

      // Determine follow status based on target user's privacy
      const followStatus = targetUser.isPrivate ? FollowStatus.PENDING : FollowStatus.ACCEPTED;

      // Create follow record
      await this.followModel.create({
        followerId,
        followingId,
        status: followStatus,
        isDeleted: false,
      } as any);

      const message = targetUser.isPrivate
        ? 'Follow request sent successfully'
        : 'User followed successfully';

      return {
        data: {
          status: true,
          message,
          followStatus,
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

  // Unfollow a user
  async unfollowUser(unfollowUserDto: UnfollowUserDto) {
    try {
      const { followerId, followingId } = unfollowUserDto;

      // Check if follow exists
      const follow = await this.followModel.findOne({
        followerId,
        followingId,
        isDeleted: false,
      } as any);
      if (!follow) {
        throw new NotFoundException('You are not following this user');
      }

      // Soft delete the follow record
      await this.followModel.findOneAndUpdate(
        {
          followerId,
          followingId,
        } as any,
        {
          isDeleted: true,
          deletedAt: new Date(),
        },
        { new: true },
      );

      return {
        data: {
          status: true,
          message: 'User unfollowed successfully',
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

  // Accept follow request (for private accounts)
  async acceptFollowRequest(userId: string, acceptDto: AcceptFollowRequestDto) {
    try {
      const { followerId } = acceptDto;

      // Check if follow request exists
      const follow = await this.followModel.findOne({
        followerId,
        followingId: userId,
        isDeleted: false,
      } as any);
      if (!follow) {
        throw new NotFoundException('Follow request not found');
      }

      if (follow.status === FollowStatus.ACCEPTED) {
        return {
          data: {
            status: true,
            message: 'Follow request already accepted',
          },
        };
      }

      if (follow.status !== FollowStatus.PENDING) {
        throw new BadRequestException('Invalid follow request status');
      }

      // Update status to accepted
      await this.followModel.findOneAndUpdate(
        {
          followerId,
          followingId: userId,
          isDeleted: false,
        } as any,
        { status: FollowStatus.ACCEPTED },
        { new: true },
      );

      return {
        data: {
          status: true,
          message: 'Follow request accepted successfully',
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

  // Reject follow request (for private accounts)
  async rejectFollowRequest(userId: string, rejectDto: RejectFollowRequestDto) {
    try {
      const { followerId } = rejectDto;

      // Check if follow request exists
      const follow = await this.followModel.findOne({
        followerId,
        followingId: userId,
        isDeleted: false,
      } as any);
      if (!follow) {
        throw new NotFoundException('Follow request not found');
      }

      if (follow.status !== FollowStatus.PENDING) {
        throw new BadRequestException('Invalid follow request status');
      }

      // Soft delete the follow request
      await this.followModel.findOneAndUpdate(
        {
          followerId,
          followingId: userId,
        } as any,
        {
          isDeleted: true,
          deletedAt: new Date(),
        },
        { new: true },
      );

      return {
        data: {
          status: true,
          message: 'Follow request rejected successfully',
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

  // Remove a follower
  async removeFollower(userId: string, removeDto: RemoveFollowerDto) {
    try {
      const { followerId } = removeDto;

      // Check if follower exists
      const follow = await this.followModel.findOne({
        followerId,
        followingId: userId,
        isDeleted: false,
      } as any);
      if (!follow) {
        throw new NotFoundException('This user is not following you');
      }

      // Soft delete the follow record
      await this.followModel.findOneAndUpdate(
        {
          followerId,
          followingId: userId,
        } as any,
        {
          isDeleted: true,
          deletedAt: new Date(),
        },
        { new: true },
      );

      return {
        data: {
          status: true,
          message: 'Follower removed successfully',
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

  // Get followers list
  async getFollowers(userId: string, page: number = 1, limit: number = 20) {
    try {
      const skip = (page - 1) * limit;
      const query: any = {
        followingId: userId,
        status: FollowStatus.ACCEPTED,
        isDeleted: false,
      };

      const [followers, total] = await Promise.all([
        this.followModel
          .find(query)
          .populate('followerId', 'username name profileImage')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        this.followModel.countDocuments(query),
      ]);

      const followersList = followers.map((follow: any) => ({
        userId: follow.followerId._id.toString(),
        username: follow.followerId.username,
        name: follow.followerId.name,
        profileImage: follow.followerId.profileImage?.imageUrl || null,
        status: follow.status,
        followedAt: follow.createdAt,
      }));

      return {
        data: {
          status: true,
          message: 'Followers retrieved successfully',
          followers: followersList,
          total,
          page,
          limit,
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

  // Get following list
  async getFollowing(userId: string, page: number = 1, limit: number = 20) {
    try {
      const skip = (page - 1) * limit;
      const query: any = {
        followerId: userId,
        status: FollowStatus.ACCEPTED,
        isDeleted: false,
      };

      const [following, total] = await Promise.all([
        this.followModel
          .find(query)
          .populate('followingId', 'username name profileImage')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        this.followModel.countDocuments(query),
      ]);

      const followingList = following.map((follow: any) => ({
        userId: follow.followingId._id.toString(),
        username: follow.followingId.username,
        name: follow.followingId.name,
        profileImage: follow.followingId.profileImage?.imageUrl || null,
        status: follow.status,
        followedAt: follow.createdAt,
      }));

      return {
        data: {
          status: true,
          message: 'Following retrieved successfully',
          following: followingList,
          total,
          page,
          limit,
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

  // Get pending follow requests (for private accounts)
  async getPendingRequests(userId: string, page: number = 1, limit: number = 20) {
    try {
      const skip = (page - 1) * limit;
      const query: any = {
        followingId: userId,
        status: FollowStatus.PENDING,
        isDeleted: false,
      };

      const [followers, total] = await Promise.all([
        this.followModel
          .find(query)
          .populate('followerId', 'username name profileImage')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        this.followModel.countDocuments(query),
      ]);

      const requestsList = followers.map((follow: any) => ({
        userId: follow.followerId._id.toString(),
        username: follow.followerId.username,
        name: follow.followerId.name,
        profileImage: follow.followerId.profileImage?.imageUrl || null,
        status: follow.status,
        requestedAt: follow.createdAt,
      }));

      return {
        data: {
          status: true,
          message: 'Pending requests retrieved successfully',
          requests: requestsList,
          total,
          page,
          limit,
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

  // Get follow statistics
  async getFollowStats(userId: string) {
    try {
      const [followersCount, followingCount, pendingRequestsCount] = await Promise.all([
        this.followModel.countDocuments({
          followingId: userId,
          status: FollowStatus.ACCEPTED,
          isDeleted: false,
        } as any),
        this.followModel.countDocuments({
          followerId: userId,
          status: FollowStatus.ACCEPTED,
          isDeleted: false,
        } as any),
        this.followModel.countDocuments({
          followingId: userId,
          status: FollowStatus.PENDING,
          isDeleted: false,
        } as any),
      ]);

      return {
        data: {
          status: true,
          message: 'Follow stats retrieved successfully',
          followersCount,
          followingCount,
          pendingRequestsCount,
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

  // Check if user is following another user
  async checkFollowStatus(followerId: string, followingId: string) {
    try {
      const follow = await this.followModel.findOne({
        followerId,
        followingId,
        isDeleted: false,
      } as any);

      const followStatus = follow ? follow.status : null;

      return {
        data: {
          status: true,
          message: 'Follow status retrieved successfully',
          isFollowing: followStatus === FollowStatus.ACCEPTED,
          followStatus: followStatus || 'not_following',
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
