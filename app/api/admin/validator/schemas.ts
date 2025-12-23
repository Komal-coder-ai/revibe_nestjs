import { z } from 'zod';

export const updateAdminProfileSchema = z.object({
  username: z.string().min(3),
  email: z.string().email(),
});
