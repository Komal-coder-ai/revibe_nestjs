// Query/Filter DTOs for pagination and filtering
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber, Min, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export enum PostSortBy {
  CREATED_AT = 'createdAt',
  LIKES_COUNT = 'likesCount',
  COMMENTS_COUNT = 'commentsCount',
  VIEWS_COUNT = 'viewsCount',
}

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

export class GetPostsQueryDto {
  @ApiPropertyOptional({ example: 1, minimum: 1, description: 'Page number' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 10, minimum: 1, description: 'Posts per page' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 10;

  @ApiPropertyOptional({
    enum: PostSortBy,
    example: PostSortBy.CREATED_AT,
    description: 'Sort by field',
  })
  @IsOptional()
  @IsEnum(PostSortBy)
  sortBy?: PostSortBy = PostSortBy.CREATED_AT;

  @ApiPropertyOptional({
    enum: SortOrder,
    example: SortOrder.DESC,
    description: 'Sort order',
  })
  @IsOptional()
  @IsEnum(SortOrder)
  order?: SortOrder = SortOrder.DESC;

  @ApiPropertyOptional({
    example: 'nature',
    description: 'Filter by hashtag (without # symbol)',
  })
  @IsOptional()
  @IsString()
  hashtag?: string;

  @ApiPropertyOptional({
    example: '507f1f77bcf86cd799439011',
    description: 'Filter posts by specific user ID',
  })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiPropertyOptional({
    example: 'image',
    enum: ['image', 'video', 'text', 'carousel'],
    description: 'Filter by post type',
  })
  @IsOptional()
  @IsString()
  type?: string;
}
