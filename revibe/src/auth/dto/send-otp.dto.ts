// Mobile login DTO - Step 1: Send OTP
import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches } from 'class-validator';

export class SendOtpDto {
  @ApiProperty({
    description: 'Country code',
    example: '+91',
  })
  @IsString()
  @Matches(/^\+\d{1,4}$/, {
    message: 'Country code must start with + and contain 1-4 digits',
  })
  countryCode: string;

  @ApiProperty({
    description: 'Mobile number without country code',
    example: '9876543210',
  })
  @IsString()
  @Matches(/^\d{4,15}$/, {
    message: 'Phone must be a valid mobile number (4-15 digits)',
  })
  phone: string;
}
