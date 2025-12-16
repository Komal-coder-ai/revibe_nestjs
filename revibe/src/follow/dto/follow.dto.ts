// Follow DTOs
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsMongoId } from 'class-validator';

export class FollowUserDto {
  @ApiProperty({
    description: 'User ID to follow',
    example: '507f1f77bcf86cd799439011',
  })
  @IsMongoId()
  followingId: string;
}

export class UnfollowUserDto {
  @ApiProperty({
    description: 'User ID to unfollow',
    example: '507f1f77bcf86cd799439011',
  })
  @IsMongoId()
  followingId: string;

  @ApiProperty({
    description: 'Current user ID (follower)',
    example: '507f1f77bcf86cd799439011',
  })
  @IsMongoId()
  followerId: string;
}

export class AcceptFollowRequestDto {
  @ApiProperty({
    description: 'Follower user ID whose request to accept',
    example: '507f1f77bcf86cd799439011',
  })
  @IsMongoId()
  followerId: string;
}

export class RejectFollowRequestDto {
  @ApiProperty({
    description: 'Follower user ID whose request to reject',
    example: '507f1f77bcf86cd799439011',
  })
  @IsMongoId()
  followerId: string;
}

export class RemoveFollowerDto {
  @ApiProperty({
    description: 'Follower user ID to remove',
    example: '507f1f77bcf86cd799439011',
  })
  @IsMongoId()
  followerId: string;
}
