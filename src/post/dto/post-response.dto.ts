export class UserSummaryDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  userId: string;

  @ApiProperty({ example: 'johndoe' })
  username: string;

  @ApiProperty({ example: 'John Doe' })
  name: string;

  @ApiPropertyOptional({
    description: 'Profile image',
    example: {
      imageUrl: 'https://example.com/profile/image.jpg',
      thumbUrl: 'https://example.com/profile/thumb.jpg',
    },
  })
  profileImage?: {
    imageUrl: string;
    thumbUrl: string;
  };
}
// Post Response DTOs
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class MediaItemResponseDto {
  @ApiProperty({ example: 'https://example.com/media/image.jpg' })
  url: string;

  @ApiProperty({ example: 'https://example.com/media/thumb.jpg' })
  thumbUrl: string;

  @ApiProperty({ example: 'image' })
  type: string;

  @ApiPropertyOptional({ example: 1080 })
  width?: number;

  @ApiPropertyOptional({ example: 1920 })
  height?: number;

  @ApiPropertyOptional({ example: 30 })
  duration?: number;

  @ApiPropertyOptional({ example: 'image/jpeg' })
  format?: string;
}

export class LocationResponseDto {
  @ApiProperty({ example: 'Eiffel Tower' })
  name: string;

  @ApiPropertyOptional({ example: 'Champ de Mars, 5 Avenue Anatole, Paris' })
  address?: string;

  @ApiPropertyOptional({ example: 48.8584 })
  latitude?: number;

  @ApiPropertyOptional({ example: 2.2945 })
  longitude?: number;
}

export class PostResponseDto {
  @ApiProperty({ example: true })
  status: boolean;

  @ApiProperty({ example: 'Post created successfully' })
  message: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439011' })
  postId?: string;

  @ApiProperty({ example: 'image' })
  type?: string;

  @ApiProperty({ example: 'Beautiful sunset! #nature #photography' })
  caption?: string;

  @ApiProperty({ example: ['nature', 'photography'] })
  hashtags?: string[];

  @ApiProperty({ type: UserSummaryDto })
  user: UserSummaryDto;

  @ApiPropertyOptional({
    description: 'Options for poll/quiz (2-4 options)',
    example: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
  })
  options?: string[];

  @ApiPropertyOptional({
    description: 'Correct option index (for quiz only, 0-based)',
    example: 1,
  })
  correctOptionIndex?: number;

  @ApiPropertyOptional({ type: [MediaItemResponseDto] })
  media?: MediaItemResponseDto[];

  @ApiPropertyOptional({ type: LocationResponseDto })
  location?: LocationResponseDto;

  @ApiPropertyOptional({ example: ['507f1f77bcf86cd799439012'] })
  taggedUsers?: string[];

  @ApiPropertyOptional({ example: 150 })
  likesCount?: number;

  @ApiPropertyOptional({ example: 25 })
  commentsCount?: number;

  @ApiPropertyOptional({ example: 10 })
  sharesCount?: number;

  @ApiPropertyOptional({ example: 1500 })
  viewsCount?: number;

  @ApiPropertyOptional({ example: false })
  commentsDisabled?: boolean;

  @ApiPropertyOptional({ example: false })
  likesHidden?: boolean;

  @ApiPropertyOptional({ example: true })
  isEdited?: boolean;

  @ApiPropertyOptional({ example: '2025-12-17T10:00:00.000Z' })
  editedAt?: Date;

  @ApiPropertyOptional({ example: '2025-12-17T08:00:00.000Z' })
  createdAt?: Date;

  @ApiPropertyOptional({ example: '2025-12-17T10:00:00.000Z' })
  updatedAt?: Date;
}

export class PostsListResponseDto {
  @ApiProperty({ example: true })
  status: boolean;

  @ApiProperty({ example: 'Posts retrieved successfully' })
  message: string;

  @ApiProperty({ type: [PostResponseDto] })
  posts: PostResponseDto[];

  @ApiProperty({ example: 50 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 5 })
  totalPages: number;
}

export class MessageResponseDto {
  @ApiProperty({ example: true })
  status: boolean;

  @ApiProperty({ example: 'Operation successful' })
  message: string;
}
