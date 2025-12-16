// AuthController for social media app with Aadhaar verification
import {
  Controller,
  Post,
  Body,
  Ip,
  HttpCode,
  HttpStatus,
  UseGuards ,
  Request,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { VerifyAadhaarDto } from './dto/verify-aadhaar.dto';
import { CompleteProfileDto } from './dto/complete-profile.dto';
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
      'Send 6-digit OTP to mobile number for authentication. Creates user if not exists.',
  })
  @ApiResponse({
    status: 200,
    description: 'OTP sent successfully',
    type: SendOtpResponseDto,
  })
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
      'Resend 6-digit OTP to existing user mobile number. User must exist.',
  })
  @ApiResponse({
    status: 200,
    description: 'OTP resent successfully',
    type: SendOtpResponseDto,
  })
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
  @ApiResponse({
    status: 200,
    description: 'OTP verified successfully. Returns tokens for returning users or next steps for new users.',
  })
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.authService.verifyOtp(verifyOtpDto);
  }

  @Post('verifyAadhaar')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Step 3: Verify Aadhaar number',
    description: 'Verify 12-digit Aadhaar number after OTP verification.',
  })
  @ApiResponse({
    status: 200,
    description: 'Aadhaar verified successfully',
  })
  async verifyAadhaar(@Body() verifyAadhaarDto: VerifyAadhaarDto) {
    return this.authService.verifyAadhaar(verifyAadhaarDto);
  }

  @Post('completeProfile/:userId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Step 4: Complete user profile',
    description:
      'Fill profile details including name, username, bio, email, referral code, and profile image.',
  })
  @ApiResponse({
    status: 200,
    description: 'Profile completed successfully. Returns access and refresh tokens.',
    type: LoginResponseDto,
  })
  async completeProfile(
    @Param('userId') userId: string,
    @Body() completeProfileDto: CompleteProfileDto,
  ) {
    return this.authService.completeProfile(userId, completeProfileDto);
  }

  @Post('demoLogin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Login as demo user',
    description: 'Quick login as a demo user without authentication.',
  })
  @ApiResponse({
    status: 200,
    description: 'Demo user logged in successfully',
    type: LoginResponseDto,
  })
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
  @ApiResponse({
    status: 200,
    description: 'Tokens refreshed successfully',
    type: TokensResponseDto,
  })
  async refreshToken(
    @Body() refreshTokenDto: RefreshTokenDto,
  ) {
    return this.authService.refreshToken(refreshTokenDto);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  // @UseGuards(JwtAuthGuard)
  // @ApiBearerAuth()
  @ApiOperation({
    summary: 'Logout',
    description: 'Logout user (client should remove tokens).',
  })
  @ApiResponse({
    status: 200,
    description: 'Logged out successfully',
    type: MessageResponseDto,
  })
  async logout(@Request() req) {
    return this.authService.logout(req.user.userId);
  }

  @Post('logoutAll')
  @HttpCode(HttpStatus.OK)
  // @UseGuards(JwtAuthGuard)
  // @ApiBearerAuth()
  @ApiOperation({
    summary: 'Logout from all devices',
    description: 'Logout user from all devices (client should remove tokens).',
  })
  @ApiResponse({
    status: 200,
    description: 'Logged out from all devices successfully',
    type: MessageResponseDto,
  })
  async logoutAllDevices(@Request() req) {
    return this.authService.logoutAllDevices(req.user.userId);
  }
}
