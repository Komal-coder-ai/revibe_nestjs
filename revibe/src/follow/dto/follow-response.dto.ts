// Follow Response DTOs
import { ApiProperty } from '@nestjs/swagger';

export class FollowerDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  userId: string;

  @ApiProperty({ example: 'john_doe' })
  username: string;

  @ApiProperty({ example: 'John Doe' })
  name: string;

  @ApiProperty({ example: 'https://example.com/profile.jpg' })
  profileImage?: string;

  @ApiProperty({ example: 'pending' })
  status: string;

  @ApiProperty({ example: '2024-01-15T10:30:00.000Z' })
  followedAt: Date;
}

export class FollowingDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  userId: string;

  @ApiProperty({ example: 'jane_doe' })
  username: string;

  @ApiProperty({ example: 'Jane Doe' })
  name: string;

  @ApiProperty({ example: 'https://example.com/profile.jpg' })
  profileImage?: string;

  @ApiProperty({ example: 'accepted' })
  status: string;

  @ApiProperty({ example: '2024-01-15T10:30:00.000Z' })
  followedAt: Date;
}

export class FollowStatsDto {
  @ApiProperty({ example: 100 })
  followersCount: number;

  @ApiProperty({ example: 150 })
  followingCount: number;

  @ApiProperty({ example: 5 })
  pendingRequestsCount: number;
}

export class FollowResponseDto {
  @ApiProperty({ example: true })
  status: boolean;

  @ApiProperty({ example: 'User followed successfully' })
  message: string;

  @ApiProperty({ example: 'accepted' })
  followStatus?: string;
}

export class FollowersListResponseDto {
  @ApiProperty({ example: true })
  status: boolean;

  @ApiProperty({ example: 'Followers retrieved successfully' })
  message: string;

  @ApiProperty({ type: [FollowerDto] })
  followers: FollowerDto[];

  @ApiProperty({ example: 100 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;
}

export class FollowingListResponseDto {
  @ApiProperty({ example: true })
  status: boolean;

  @ApiProperty({ example: 'Following retrieved successfully' })
  message: string;

  @ApiProperty({ type: [FollowingDto] })
  following: FollowingDto[];

  @ApiProperty({ example: 150 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;
}
