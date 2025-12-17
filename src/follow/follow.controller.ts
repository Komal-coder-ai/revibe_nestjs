// Follow Controller
import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
  Request,
  Delete,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { FollowService } from './follow.service';
import {
  FollowUserDto,
  UnfollowUserDto,
  AcceptFollowRequestDto,
  RejectFollowRequestDto,
  RemoveFollowerDto,
} from './dto/follow.dto';
import {
  FollowResponseDto,
  FollowersListResponseDto,
  FollowingListResponseDto,
  FollowStatsDto,
} from './dto/follow-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Follow')
@Controller('follow')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('accessToken')
export class FollowController {
  constructor(private readonly followService: FollowService) { }

  @Post('followUser')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Follow a user',
    description: 'Follow a user. Sends request if account is private, follows directly if public.',
  })
  @ApiResponse({
    status: 200,
    description: 'User followed successfully or request sent',
    type: FollowResponseDto,
  })
  async followUser(@Request() req, @Body() followUserDto: FollowUserDto) {
    return this.followService.followUser(req.user.userId, followUserDto);
  }

  @Post('unfollowUser')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Unfollow a user',
    description: 'Unfollow a user you are currently following.',
  })
  @ApiResponse({
    status: 200,
    description: 'User unfollowed successfully',
    type: FollowResponseDto,
  })
  async unfollowUser(@Request() req, @Body() unfollowUserDto: UnfollowUserDto) {
    unfollowUserDto.followerId = req.user.userId;
    return this.followService.unfollowUser(unfollowUserDto);
  }

  @Post('acceptRequest')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Accept follow request',
    description: 'Accept a pending follow request (for private accounts).',
  })
  @ApiResponse({
    status: 200,
    description: 'Follow request accepted successfully',
    type: FollowResponseDto,
  })
  async acceptFollowRequest(@Request() req, @Body() acceptDto: AcceptFollowRequestDto) {
    return this.followService.acceptFollowRequest(req.user.userId, acceptDto);
  }

  @Post('rejectRequest')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Reject follow request',
    description: 'Reject a pending follow request (for private accounts).',
  })
  @ApiResponse({
    status: 200,
    description: 'Follow request rejected successfully',
    type: FollowResponseDto,
  })
  async rejectFollowRequest(@Request() req, @Body() rejectDto: RejectFollowRequestDto) {
    return this.followService.rejectFollowRequest(req.user.userId, rejectDto);
  }

  @Post('removeFollower')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Remove a follower',
    description: 'Remove a user from your followers list.',
  })
  @ApiResponse({
    status: 200,
    description: 'Follower removed successfully',
    type: FollowResponseDto,
  })
  async removeFollower(@Request() req, @Body() removeDto: RemoveFollowerDto) {
    return this.followService.removeFollower(req.user.userId, removeDto);
  }

  @Get('followers/:userId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get followers list',
    description: 'Get list of users following the specified user.',
  })
  @ApiParam({
    name: 'userId',
    description: 'User ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page',
    example: 20,
  })
  @ApiResponse({
    status: 200,
    description: 'Followers retrieved successfully',
    type: FollowersListResponseDto,
  })
  async getFollowers(
    @Param('userId') userId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.followService.getFollowers(userId, page || 1, limit || 20);
  }

  @Get('following/:userId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get following list',
    description: 'Get list of users that the specified user is following.',
  })
  @ApiParam({
    name: 'userId',
    description: 'User ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page',
    example: 20,
  })
  @ApiResponse({
    status: 200,
    description: 'Following retrieved successfully',
    type: FollowingListResponseDto,
  })
  async getFollowing(
    @Param('userId') userId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.followService.getFollowing(userId, page || 1, limit || 20);
  }

  @Get('pendingRequests')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get pending follow requests',
    description: 'Get list of pending follow requests (for private accounts).',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page',
    example: 20,
  })
  @ApiResponse({
    status: 200,
    description: 'Pending requests retrieved successfully',
  })
  async getPendingRequests(
    @Request() req,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.followService.getPendingRequests(req.user.userId, page || 1, limit || 20);
  }

  @Get('stats/:userId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get follow statistics',
    description: 'Get followers count, following count, and pending requests count.',
  })
  @ApiParam({
    name: 'userId',
    description: 'User ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Follow stats retrieved successfully',
    type: FollowStatsDto,
  })
  async getFollowStats(@Param('userId') userId: string) {
    return this.followService.getFollowStats(userId);
  }

  @Get('checkStatus/:followingId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Check follow status',
    description: 'Check if you are following a specific user.',
  })
  @ApiParam({
    name: 'followingId',
    description: 'User ID to check',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'Follow status retrieved successfully',
  })
  async checkFollowStatus(@Request() req, @Param('followingId') followingId: string) {
    return this.followService.checkFollowStatus(req.user.userId, followingId);
  }
}
