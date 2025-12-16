// AuthService for social media app with Aadhaar verification
import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { User } from './schemas/user.schema';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { VerifyAadhaarDto } from './dto/verify-aadhaar.dto';
import { CompleteProfileDto } from './dto/complete-profile.dto';
import { DemoLoginDto } from './dto/demo-login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import {
  SignupResponseDto,
  LoginResponseDto,
  TokensResponseDto,
  MessageResponseDto,
} from './dto/auth-response.dto';

@Injectable()
export class AuthService {
  private readonly MAX_FAILED_ATTEMPTS = 5;
  private readonly LOCK_DURATION = 15 * 60 * 1000; // 15 minutes
  private readonly OTP_EXPIRY = 10 * 60 * 1000; // 10 minutes

  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private readonly jwtService: JwtService,
  ) {}

  // Step 1: Send OTP to mobile number
  async sendOtp(sendOtpDto: SendOtpDto, ip: string): Promise<{ data: { status: boolean; message: string; otp?: string } }> {
    try {
      const { countryCode, phone } = sendOtpDto;

      // Check if user exists
      let user = await this.userModel.findOne({ countryCode, phone, isDeleted: false });

      // Generate OTP
      const otp = this.generateOTP();
      const otpExpiresAt = new Date(Date.now() + this.OTP_EXPIRY);

      if (!user) {
        // Create new user
        user = await this.userModel.create({
          countryCode,
          phone,
          otp,
          otpExpiresAt,
          isVerified: false,
          isProfileComplete: false,
        });
      } else {
        // Update existing user with new OTP
        await this.userModel.findByIdAndUpdate(user._id, {
          otp,
          otpExpiresAt,
        });
      }

      // TODO: Send OTP via SMS service (integrate with SMS gateway)
      console.log(`OTP for ${countryCode}${phone}: ${otp}`);

      return {
        data: {
          status: true,
          message: 'OTP sent successfully to your mobile number',
          otp: otp, // Return OTP in response for development (remove in production)
        },
      };
    } catch (error) {
      // Handle MongoDB duplicate key errors
      if (error.code === 11000) {
        return {
          data: {
            status: false,
            message: 'Phone number already registered with this account',
          },
        };
      }
      
      return {
        data: {
          status: false,
          message: error.message,
        },
      };
    }
  }

  // Resend OTP to mobile number
  async resendOtp(sendOtpDto: SendOtpDto, ip: string): Promise<{ data: { status: boolean; message: string; otp?: string } }> {
    try {
      const { countryCode, phone } = sendOtpDto;

      // Check if user exists
      const user = await this.userModel.findOne({ countryCode, phone, isDeleted: false });

      if (!user) {
        throw new NotFoundException('User not found. Please signup first.');
      }

      // Generate new OTP
      const otp = this.generateOTP();
      const otpExpiresAt = new Date(Date.now() + this.OTP_EXPIRY);

      // Update user with new OTP
      await this.userModel.findByIdAndUpdate(user._id, {
        otp,
        otpExpiresAt,
      });

      // TODO: Send OTP via SMS service (integrate with SMS gateway)
      console.log(`Resent OTP for ${countryCode}${phone}: ${otp}`);

      return {
        data: {
          status: true,
          message: 'OTP resent successfully to your mobile number',
          otp: otp, // Return OTP in response for development (remove in production)
        },
      };
    } catch (error) {
      return {
        data: {
          status: false,
          message: error.message,
        },
      };
    }
  }

  // Step 2: Verify OTP
  async verifyOtp(
    verifyOtpDto: VerifyOtpDto,
  ): Promise<{
    data: {
      status: boolean;
      message: string;
      userId?: string;
      countryCode?: string;
      phone?: string;
      requiresAadhaar?: boolean;
      requiresProfile?: boolean;
      accessToken?: string;
      refreshToken?: string;
    };
  }> {
    try {
      const { countryCode, phone, otp } = verifyOtpDto;

      if (!phone) {
        throw new BadRequestException('Phone number is required');
      }

      const user = await this.userModel.findOne({ countryCode, phone, isDeleted: false });

      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // Check if OTP exists (already used/verified)
      if (!user.otp) {
        throw new BadRequestException('OTP already verified or expired. Please request a new OTP.');
      }

      // Check OTP match
      if (user.otp !== otp) {
        throw new UnauthorizedException('Invalid OTP');
      }

      // Check OTP expiry
      if (!user.otpExpiresAt || user.otpExpiresAt < new Date()) {
        throw new UnauthorizedException('OTP has expired. Please request a new OTP.');
      }

      // Clear OTP after successful verification (set to undefined to prevent reuse)
      await this.userModel.findByIdAndUpdate(user._id, {
        otp: undefined,
        otpExpiresAt: undefined,
        isVerified: true,
      });

      // Check if user has already completed profile (returning user)
      if (user.aadhaar && user.isProfileComplete) {
        // User has completed registration before - login directly
        const tokens = await this.generateTokens(user._id.toString());

        return {
          data: {
            status: true,
            message: 'OTP verified successfully. User logged in',
            ...tokens,
            userId: user._id.toString(),
          },
        };
      }

      // New user - needs to complete registration
      return {
        data: {
          status: true,
          message: 'OTP verified successfully. Please complete your profile',
          userId: user._id.toString(),
          countryCode: user.countryCode,
          phone: user.phone,
          requiresAadhaar: !user.aadhaar,
          requiresProfile: !user.isProfileComplete,
        },
      };
    } catch (error) {
      return {
        data: {
          status: false,
          message: error.message,
        },
      };
    }
  }

  // Step 3: Verify Aadhaar
  async verifyAadhaar(
    verifyAadhaarDto: VerifyAadhaarDto,
  ): Promise<{
    data: {
      status: boolean;
      message: string;
      userId?: string;
      countryCode?: string;
      phone?: string;
      aadhaar?: string;
      requiresProfile?: boolean;
    };
  }> {
    try {
      const { countryCode, phone, aadhaar } = verifyAadhaarDto;

      const user = await this.userModel.findOne({ countryCode, phone, isDeleted: false });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (!user.isVerified) {
        throw new BadRequestException('Please verify OTP first');
      }

      // Check if Aadhaar already exists for another user
      const existingAadhaar = await this.userModel.findOne({ aadhaar, isDeleted: false });
      if (existingAadhaar && existingAadhaar._id.toString() !== user._id.toString()) {
        throw new ConflictException('This Aadhaar number is already registered');
      }

      // Update user with Aadhaar
      await this.userModel.findByIdAndUpdate(user._id, {
        aadhaar,
      });

      return {
        data: {
          status: true,
          message: 'Aadhaar verified successfully. Please complete your profile',
          userId: user._id.toString(),
          countryCode: user.countryCode,
          phone: user.phone,
          aadhaar: aadhaar,
          requiresProfile: !user.isProfileComplete,
        },
      };
    } catch (error) {
      // Handle MongoDB duplicate key errors
      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern || {})[0];
        return {
          data: {
            status: false,
            message: `${field} already exists. Please use a different ${field}.`,
          },
        };
      }
      
      return {
        data: {
          status: false,
          message: error.message,
        },
      };
    }
  }

  // Step 4: Complete Profile
  async completeProfile(
    userId: string,
    completeProfileDto: CompleteProfileDto,
  ): Promise<{ data: { status: boolean; message: string; userId?: string; accessToken?: string; refreshToken?: string } }> {
    try {
      const { name, username, bio, email, referralCode, profileImage } =
        completeProfileDto;

      const user = await this.userModel.findOne({ _id: userId, isDeleted: false });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (!user.isVerified) {
        throw new BadRequestException('Please verify OTP first');
      }

      // Check if username already exists
      if (username) {
        const existingUsername = await this.userModel.findOne({ username, isDeleted: false });
        if (existingUsername && existingUsername._id.toString() !== userId) {
          throw new ConflictException('Username already taken');
        }
      }

      // Check if email already exists
      if (email) {
        const existingEmail = await this.userModel.findOne({ email, isDeleted: false });
        if (existingEmail && existingEmail._id.toString() !== userId) {
          throw new ConflictException('Email already registered');
        }
      }

      // Verify referral code if provided
      let referredByUserId;
      if (referralCode) {
        const referrer = await this.userModel.findOne({ referralCode, isDeleted: false });
        if (!referrer) {
          throw new BadRequestException('Invalid referral code');
        }
        referredByUserId = referrer._id.toString();
      }

      // Update user profile
      await this.userModel.findByIdAndUpdate(userId, {
        name,
        username,
        bio,
        email,
        profileImage,
        referredBy: referredByUserId,
        isProfileComplete: true,
      });

      // Generate user's own referral code if not exists
      if (!user.referralCode) {
        const generatedReferralCode = this.generateReferralCode(username || userId);
        await this.userModel.findByIdAndUpdate(userId, {
          referralCode: generatedReferralCode,
        });
      }

      // Generate tokens
      const tokens = await this.generateTokens(userId);

      return {
        data: {
          status: true,
          message: 'Profile completed successfully. Welcome to the platform!',
          ...tokens,
          userId,
        },
      };
    } catch (error) {
      // Handle MongoDB duplicate key errors
      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern || {})[0];
        return {
          data: {
            status: false,
            message: `${field} already exists. Please use a different ${field}.`,
          },
        };
      }
      
      return {
        data: {
          status: false,
          message: error.message,
        },
      };
    }
  }

  // Demo User Login
  async demoLogin(demoLoginDto: DemoLoginDto, ip: string): Promise<{ data: { status: boolean; message: string; userId?: string; accessToken?: string; refreshToken?: string } }> {
    try {
      // Create or find demo user
      const demoPhone = `DEMO${Date.now().toString().slice(-9)}`;
      
      let demoUser = await this.userModel.create({
        countryCode: '+91',
        phone: demoPhone,
        name: 'Demo User',
        username: `demo_${Date.now()}`,
        isDemoUser: true,
        isVerified: true,
        isProfileComplete: true,
        referralCode: this.generateReferralCode(`demo_${Date.now()}`),
      });

      // Generate tokens
      const tokens = await this.generateTokens(demoUser._id.toString());

      return {
        data: {
          status: true,
          message: 'Demo user logged in successfully',
          ...tokens,
          userId: demoUser._id.toString(),
        },
      };
    } catch (error) {
      return {
        data: {
          status: false,
          message: error.message,
        },
      };
    }
  }

  async refreshToken(
    refreshTokenDto: RefreshTokenDto,
  ): Promise<{ data: { status: boolean; message: string; accessToken?: string; refreshToken?: string } }> {
    try {
      const { refreshToken } = refreshTokenDto;

      // Verify refresh token
      let payload;
      try {
        payload = this.jwtService.verify(refreshToken, {
          secret: process.env.JWT_REFRESH_SECRET || 'refresh-secret',
        });
      } catch (error) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Generate new tokens
      const newTokens = await this.generateTokens(payload.sub);

      return {
        data: {
          status: true,
          message: 'Tokens refreshed successfully',
          ...newTokens,
        },
      };
    } catch (error) {
      return {
        data: {
          status: false,
          message: error.message,
        },
      };
    }
  }

  async logout(userId: string): Promise<{ data: { status: boolean; message: string } }> {
    try {
      // In a simple implementation, logout is handled client-side by removing tokens
      return {
        data: {
          status: true,
          message: 'Logged out successfully',
        },
      };
    } catch (error) {
      return {
        data: {
          status: false,
          message: error.message,
        },
      };
    }
  }

  async logoutAllDevices(userId: string): Promise<{ data: { status: boolean; message: string } }> {
    try {
      // In a simple implementation, logout is handled client-side by removing tokens
      return {
        data: {
          status: true,
          message: 'Logged out from all devices successfully',
        },
      };
    } catch (error) {
      return {
        data: {
          status: false,
          message: error.message,
        },
      };
    }
  }

  // Helper methods
  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private generateReferralCode(username: string): string {
    return `REF${username.substring(0, 3).toUpperCase()}${Math.floor(Math.random() * 100000)}`;
  }

  private async generateTokens(userId: string): Promise<TokensResponseDto> {
    const payload = { sub: userId };

    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_ACCESS_SECRET || 'access-secret',
      expiresIn: '15m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET || 'refresh-secret',
      expiresIn: '7d',
    });

    return {
      accessToken,
      refreshToken,
    };
  }
}
