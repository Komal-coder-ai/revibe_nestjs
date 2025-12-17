// Verify Aadhaar DTO - Step 3: Verify Aadhaar number
import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, Length } from 'class-validator';

export class VerifyAadhaarDto {
  @ApiProperty({
    description: 'Country code',
    example: '+91',
  })
  @IsString()
  countryCode: string;

  @ApiProperty({
    description: 'Mobile number without country code (already verified via OTP)',
    example: '9876543210',
  })
  @IsString()
  phone: string;

  @ApiProperty({
    description: '12-digit Aadhaar number',
    example: '123456789012',
  })
  @IsString()
  @Length(12, 12, { message: 'Aadhaar must be exactly 12 digits' })
  @Matches(/^\d{12}$/, { message: 'Aadhaar must contain only digits' })
  aadhaar: string;
}
