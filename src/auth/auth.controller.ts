// AuthController for social media app with Aadhaar verification
import {
  Controller,
  Post,
  Body,
  Ip,
  HttpCode,
  HttpStatus,
  UseGuards,
  Request,
  Param,
  ParseFilePipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { VerifyAadhaarDto } from './dto/verify-aadhaar.dto';
import { CompleteProfileDto } from './dto/complete-profile.dto';
import { UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerConfig } from '../common/multer.config';
import { DemoLoginDto } from './dto/demo-login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { LogoutDto } from './dto/logout.dto';
import {
  LoginResponseDto,
  TokensResponseDto,
  MessageResponseDto,
  SendOtpResponseDto,
} from './dto/auth-response.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('sendOtp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Step 1: Send OTP to mobile number',
    description:
      'Send 4-digit OTP to mobile number for authentication. Creates user if not exists.',
  })
  // @ApiResponse removed
  async sendOtp(
    @Body() sendOtpDto: SendOtpDto,
    @Ip() ip: string,
  ) {
    return this.authService.sendOtp(sendOtpDto, ip);
  }

  @Post('resendOtp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Resend OTP to mobile number',
    description:
      'Resend 4-digit OTP to existing user mobile number. User must exist.',
  })
  // @ApiResponse removed
  async resendOtp(
    @Body() sendOtpDto: SendOtpDto,
    @Ip() ip: string,
  ) {
    return this.authService.resendOtp(sendOtpDto, ip);
  }

  @Post('verifyOtp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Step 2: Verify OTP',
    description: 'Verify the OTP sent to mobile number. Returns tokens directly if profile is already complete (returning user).',
  })
  // @ApiResponse removed
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto, @Ip() ip: string) {
    return this.authService.verifyOtp(verifyOtpDto, ip);
  }

  @Post('verifyAadhaar')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Step 3: Verify Aadhaar number',
    description: 'Verify 12-digit Aadhaar number after OTP verification.',
  })
  // @ApiResponse removed
  async verifyAadhaar(@Body() verifyAadhaarDto: VerifyAadhaarDto) {
    return this.authService.verifyAadhaar(verifyAadhaarDto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('accessToken')
  @Post('completeProfile')
  @HttpCode(HttpStatus.OK)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        countryCode: { type: 'string', example: '+91' },
        phone: { type: 'string', example: '9876543210' },
        name: { type: 'string', example: 'John Doe' },
        username: { type: 'string', example: 'johndoe' },
        bio: { type: 'string', example: 'I love music!' },
        email: { type: 'string', example: 'john@example.com' },
        referralCode: { type: 'string', example: 'REF123456' },
      },
    },
  })

  @UseInterceptors(FileInterceptor('file', multerConfig))
  async completeProfile(
    @Body() completeProfileDto: CompleteProfileDto,
    @Request() req,

    // @UploadedFile() file: Express.Multer.File,

    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: false, // ✅ THIS FIXES IT
      }),
    )
    file?: Express.Multer.File,
    // @Ip() ip: string,
  ) {
    if (file) {
      // ✅ public URL (NOT file.path)
      completeProfileDto.profileImage =
        `/uploads/${file.filename}`;
    }
    let userId = req.user.userId;
    return this.authService.completeProfile(completeProfileDto,userId);
  }

  @Post('demoLogin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Login as demo user',
    description: 'Quick login as a demo user without authentication.',
  })
  // @ApiResponse removed

  async demoLogin(
    @Body() demoLoginDto: DemoLoginDto,
    @Ip() ip: string,
  ) {
    return this.authService.demoLogin(demoLoginDto, ip);
  }

  @Post('refreshToken')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Refresh access token',
    description:
      'Get a new access token using refresh token. Implements token rotation.',
  })
  // @ApiResponse removed
  async refreshToken(
    @Body() refreshTokenDto: RefreshTokenDto,
  ) {
    return this.authService.refreshToken(refreshTokenDto);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Logout',
    description: 'Logout user (client should remove tokens).',
  })
  // @ApiResponse removed
  async logout(@Request() req) {
    const userId = req.user?.userId;
    return this.authService.logout(userId);
  }
}
