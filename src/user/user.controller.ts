// User Controller
import {
  Controller,
  Get,
  Put,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Request,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UserService } from './user.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerConfig } from '../common/multer.config';
import { UserProfileResponseDto } from './dto/user-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('User')
@Controller('user')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('accessToken')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('profile')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get my profile',
    description: 'Get your own profile information (uses JWT token)',
  })
  // @ApiResponse removed
  async getMyProfile(@Request() req) {
    return this.userService.getProfile(req.user.userId);
  }

  @Put('updateProfile')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Update my profile',
    description: 'Update your own profile information (uses JWT token, multipart for profile image)',
  })
  // @ApiResponse removed
  @UseInterceptors(FileInterceptor('file', multerConfig))
  async updateMyProfile(
    @Request() req,
    @Body() updateProfileDto: UpdateProfileDto,
    @UploadedFile() file: any,
  ) {
    // If file uploaded, add file path to DTO
    if (file) {
      (updateProfileDto as any).localProfileImage = file.path;
    }
    return this.userService.updateProfile(req.user.userId, updateProfileDto);
  }

  @Get('public/:userId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get public profile by userId',
    description: 'Get public profile info for any user by userId (for viewing other users profiles)',
  })
  async getPublicProfile(@Request() req, @Body() body, @Param('userId') userId: string) {
    return this.userService.getPublicProfile(userId);
  }
}
