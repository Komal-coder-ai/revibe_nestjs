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
    description: '4-digit OTP code',
    example: '1234',
  })
  @IsString()
  @Length(4, 4, { message: 'OTP must be exactly 4 digits' })
  otp: string;
}
