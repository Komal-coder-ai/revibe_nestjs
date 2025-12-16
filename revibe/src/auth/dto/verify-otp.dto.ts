// Verify OTP DTO with validation and Swagger decorators
import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class VerifyOtpDto {
  @ApiProperty({
    description: 'Country code',
    example: '+91',
  })
  @IsString()
  countryCode: string;

  @ApiProperty({
    description: 'Mobile number without country code',
    example: '9876543210',
  })
  @IsString()
  phone: string;

  @ApiProperty({
    description: '6-digit OTP code',
    example: '123456',
  })
  @IsString()
  @Length(6, 6, { message: 'OTP must be exactly 6 digits' })
  otp: string;
}
