// Update Profile DTO
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsOptional,
  MinLength,
  MaxLength,
  Matches,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ImageDto {
  @ApiPropertyOptional({
    example: 'https://example.com/profile/image.jpg',
  })
  @IsOptional()
  @IsString()
  imageUrl: string;

  @ApiPropertyOptional({
    example: 'https://example.com/profile/thumb.jpg',
  })
  @IsOptional()
  @IsString()
  thumbUrl: string;

  @ApiPropertyOptional({ example: 'image' })
  @IsOptional()
  @IsString()
  type: string;

  @ApiPropertyOptional({ example: '1080', description: 'Width of the image' })
  @IsOptional()
  @IsString()
  width: string;

  @ApiPropertyOptional({ example: '1920', description: 'Height of the image' })
  @IsOptional()
  @IsString()
  height: string;

  @ApiPropertyOptional({
    example: 'portrait',
    description: 'Orientation of the image',
  })
  @IsOptional()
  @IsString()
  orientation: string;

  @ApiPropertyOptional({ example: 'image/jpeg' })
  @IsOptional()
  @IsString()
  format: string;
}

export class UpdateProfileDto {
  @ApiPropertyOptional({
    description: 'User full name',
    example: 'John Doe',
  })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  name?: string;

  @ApiPropertyOptional({
    description: 'Unique username',
    example: 'johndoe123',
  })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(30)
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: 'Username can only contain letters, numbers, and underscores',
  })
  username?: string;

  @ApiPropertyOptional({
    description: 'User bio/description',
    example: 'Love photography and travel',
  })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  bio?: string;

  @ApiPropertyOptional({
    description: 'Email address',
    example: 'john@example.com',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    description: 'Profile image details',
    type: ImageDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => ImageDto)
  profileImage?: ImageDto;
}
