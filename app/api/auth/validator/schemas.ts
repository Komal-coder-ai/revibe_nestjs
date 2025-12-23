import { z } from 'zod';

export const startOtpSchema = z.object({
  countryCode: z.string().min(1),
  mobile: z.string().min(1),
});

export const verifyOtpSchema = z.object({
  countryCode: z.string().min(1),
  mobile: z.string().min(1),
  otp: z.string().length(4),
});

export const aadharSchema = z.object({
  userId: z.string().min(1),
  aadhar: z.string().min(6),
});

export const demoLoginSchema = z.object({
  deviceId: z.string().min(1, 'deviceId is required'),
});

export const completeProfileSchema = z.object({
  userId: z.string().min(1),
  name: z.string().optional(),
  username: z.string().min(3).optional(),
  email: z.string().email().optional(),
  bio: z.string().optional(),
  countryCode: z.string().optional(),
  mobile: z.string().optional(),
  profileImage: z.string().optional(),
  referralCode: z.string().optional(),
});
