// Update Post DTO
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsArray,
  ValidateNested,
  IsBoolean,
  MaxLength,
  IsNumber,
} from 'class-validator';
import { Type } from 'class-transformer';
import { LocationDto, MediaItemDto } from './create-post.dto';

export class UpdatePostDto {
  @ApiPropertyOptional({
    description: 'Updated post caption',
    example: 'Updated caption with #newHashtag',
    maxLength: 2200,
  })
  @IsOptional()
  @IsString()
  @MaxLength(2200)
  caption?: string;

  @ApiPropertyOptional({
    description: 'Updated media items',
    type: [MediaItemDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MediaItemDto)
  media?: MediaItemDto[];

  @ApiPropertyOptional({
    description: 'Updated location information',
    type: LocationDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => LocationDto)
  location?: LocationDto;

  @ApiPropertyOptional({
    description: 'Updated tagged users',
    example: ['507f1f77bcf86cd799439011'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  taggedUsers?: string[];

  @ApiPropertyOptional({
    description: 'Disable/enable comments',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  commentsDisabled?: boolean;

  @ApiPropertyOptional({
    description: 'Hide/show like count',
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
