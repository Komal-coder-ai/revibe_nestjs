// Create Post DTO
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsOptional,
  IsArray,
  ValidateNested,
  IsBoolean,
  IsNumber,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum PostType {
  IMAGE = 'image',
  VIDEO = 'video',
  TEXT = 'text',
  CAROUSEL = 'carousel',
  QUIZ = 'quiz',
  POLL = 'poll',
}

export class MediaItemDto {
  @ApiProperty({ example: 'https://example.com/media/image.jpg' })
  @IsString()
  url: string;

  @ApiProperty({ example: 'https://example.com/media/thumb.jpg' })
  @IsString()
  thumbUrl: string;

  @ApiProperty({ example: 'image', enum: ['image', 'video'] })
  @IsString()
  type: string;

  @ApiPropertyOptional({ example: 1080 })
  @IsOptional()
  @IsNumber()
  width?: number;

  @ApiPropertyOptional({ example: 1920 })
  @IsOptional()
  @IsNumber()
  height?: number;

  @ApiPropertyOptional({ example: 30, description: 'Duration in seconds for videos' })
  @IsOptional()
  @IsNumber()
  duration?: number;

  @ApiPropertyOptional({ example: 'image/jpeg' })
  @IsOptional()
  @IsString()
  format?: string;
}

export class LocationDto {
  @ApiProperty({ example: 'Eiffel Tower' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'Champ de Mars, 5 Avenue Anatole, Paris' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 48.8584 })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional({ example: 2.2945 })
  @IsOptional()
  @IsNumber()
  longitude?: number;
}

export class CreatePostDto {
  @ApiProperty({
    description: 'Type of post',
    enum: PostType,
    example: PostType.IMAGE,
  })
  @IsEnum(PostType)
  type: PostType;

  @ApiPropertyOptional({
    description: 'Post caption with optional hashtags',
    example: 'Beautiful sunset! #nature #photography #sunset',
    maxLength: 2200,
  })
  @IsOptional()
  @IsString()
  @MaxLength(2200)
  caption?: string;

  @ApiPropertyOptional({
    description: 'Media items (images/videos) for the post',
    type: [MediaItemDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MediaItemDto)
  media?: MediaItemDto[];

  @ApiPropertyOptional({
    description: 'Location information',
    type: LocationDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => LocationDto)
  location?: LocationDto;

  @ApiPropertyOptional({
    description: 'Array of user IDs to tag in the post',
    example: ['507f1f77bcf86cd799439011', '507f1f77bcf86cd799439012'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  taggedUsers?: string[];

  @ApiPropertyOptional({
    description: 'Disable comments on this post',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  commentsDisabled?: boolean;

  @ApiPropertyOptional({
    description: 'Hide like count on this post',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  likesHidden?: boolean;

  @ApiPropertyOptional({
    description: 'Options for poll/quiz (2-4 options)',
    example: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
    minItems: 2,
    maxItems: 4,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  options?: string[];

  @ApiPropertyOptional({
    description: 'Correct option index (for quiz only, 0-based)',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  correctOptionIndex?: number;
}
