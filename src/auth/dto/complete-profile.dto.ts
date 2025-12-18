// Complete Profile DTO - Step 4: Fill profile details
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
  @ApiProperty({
    example: 'https://example.com/profile/image.jpg',
  })
  @IsOptional()
  @IsString()
  imageUrl: string;

  @ApiProperty({
    example: 'https://example.com/profile/thumb.jpg',
  })
  @IsOptional()
  @IsString()
  thumbUrl: string;

  @ApiProperty({ example: 'image' })
  @IsOptional()
  @IsString()
  type: string;

  @ApiProperty({ example: '1080', description: 'Width of the image if available' })
  @IsOptional()
  @IsString()
  width: string;

  @ApiProperty({ example: '1920', description: 'Height of the image if available' })
  @IsOptional()
  @IsString()
  height: string;

  @ApiProperty({
    example: 'portrait',
    description: 'Orientation of the image if available',
  })
  @IsOptional()
  @IsString()
  orientation: string;

  @ApiProperty({ example: 'image/jpeg' })
  @IsOptional()
  @IsString()
  format: string;
}

// export class CompleteProfileDto {
//   @ApiProperty({
//     description: 'Country code',
//     example: '+91',
//   })
//   @IsString()
//   countryCode: string;

//   @ApiProperty({
//     description: 'Mobile number without country code (already verified via OTP)',
//     example: '9876543210',
//   })
//   @IsString()
//   phone: string;

//   @ApiProperty({
//     description: 'User full name',
//     example: 'John Doe',
//   })
//   @IsString()
//   @MinLength(2)
//   @MaxLength(50)
//   name: string;

//   @ApiProperty({
//     description: 'Unique username',
//     example: 'johndoe123',
//   })
//   @IsString()
//   @MinLength(3)
//   @MaxLength(30)
//   @Matches(/^[a-zA-Z0-9_]+$/, {
//     message: 'Username can only contain letters, numbers, and underscores',
//   })
//   username: string;

//   @ApiPropertyOptional({
//     description: 'User bio/description',
//     example: 'Love photography and travel',
//   })
//   @IsOptional()
//   @IsString()
//   @MaxLength(150)
//   bio?: string;

//   @ApiPropertyOptional({
//     description: 'Email address',
//     example: 'john@example.com',
//   })
//   @IsOptional()
//   @IsEmail()
//   email?: string;

//   @ApiPropertyOptional({
//     description: 'Referral code from another user',
//     example: 'REF123456',
//   })
//   @IsOptional()
//   @IsString()
//   referralCode?: string;

//   @ApiPropertyOptional({
//     description: 'Profile image details',
//     type: ImageDto,
//   })
//   @IsOptional()
//   profileImage?: ImageDto; // S3 not available, commented out
// }

export class CompleteProfileDto {

  @ApiProperty({ example: '+91' })
  @IsString()
  countryCode: string;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Profile image file',
  })
  @IsOptional()
  file?: any;

  @ApiProperty({ example: '9876543210' })
  @IsString()
  phone: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  name: string;

  @ApiProperty({ example: 'johndoe123' })
  @IsString()
  @MinLength(3)
  @MaxLength(30)
  @Matches(/^[a-zA-Z0-9_]+$/)
  username: string;

  @ApiPropertyOptional({ example: 'Love photography and travel' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  bio?: string;

  @ApiPropertyOptional({ example: 'john@example.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 'REF123456' })
  @IsOptional()
  @IsString()
  referralCode?: string;

  // ✅ LOCAL IMAGE URL (saved from multer)
  @ApiPropertyOptional({
    example: '/uploads/profile/173451234.png',
    description: 'Local profile image URL',
  })
  @IsOptional()
  @IsString()
  profileImage?: string;
}