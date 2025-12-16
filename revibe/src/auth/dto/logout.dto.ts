// Logout DTO with validation and Swagger decorators
import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class LogoutDto {
  @ApiProperty({
    description: 'Device identifier to logout from',
    example: 'device-uuid-123',
  })
  @IsString()
  deviceId: string;
}
