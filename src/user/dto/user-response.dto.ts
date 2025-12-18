// User Response DTOs
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ProfileImageDto {
  @ApiProperty({ example: 'https://example.com/profile/image.jpg' })
  imageUrl: string;

  @ApiProperty({ example: 'https://example.com/profile/thumb.jpg' })
  thumbUrl: string;

  @ApiProperty({ example: 'image' })
  type: string;

  @ApiProperty({ example: '1080' })
  width: string;

  @ApiProperty({ example: '1920' })
  height: string;

  @ApiProperty({ example: 'portrait' })
  orientation: string;

  @ApiProperty({ example: 'image/jpeg' })
  format: string;
}

export class UserProfileResponseDto {
  @ApiProperty({
    description: 'User ID',
    example: '507f1f77bcf86cd799439011',
  })
  userId: string;

  @ApiProperty({
    description: 'Country code',
    example: '+91',
  })
  countryCode: string;

  @ApiProperty({
    description: 'Phone number',
    example: '9876543210',
  })
  phone: string;

  @ApiPropertyOptional({
    description: 'Email address',
    example: 'john@example.com',
  })
  email?: string;

  @ApiPropertyOptional({
    description: 'Username',
    example: 'johndoe123',
  })
  username?: string;

  @ApiPropertyOptional({
    description: 'Full name',
    example: 'John Doe',
  })
  name?: string;

  @ApiPropertyOptional({
    description: 'User bio',
    example: 'Love photography and travel',
  })
  bio?: string;

  @ApiPropertyOptional({
    description: 'Profile image',
    type: ProfileImageDto,
  })
  // profileImage?: ProfileImageDto; // S3 not available, commented out

  @ApiPropertyOptional({
    description: 'Referral code',
    example: 'REF123456',
  })
  referralCode?: string;

  @ApiPropertyOptional({
    description: 'Referred by',
    example: 'REF987654',
  })
  referredBy?: string;

  @ApiProperty({
    description: 'Account verification status',
    example: true,
  })
  isVerified: boolean;

  @ApiProperty({
    description: 'Profile completion status',
    example: true,
  })
  isProfileComplete: boolean;

  @ApiProperty({
    description: 'Demo user flag',
    example: false,
  })
  isDemoUser: boolean;

  @ApiProperty({
    description: 'Account creation date',
    example: '2025-12-16T10:30:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
    example: '2025-12-16T10:30:00.000Z',
  })
  updatedAt: Date;
}
