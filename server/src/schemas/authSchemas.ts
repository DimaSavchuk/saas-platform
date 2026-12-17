import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email().max(254));

const password = z
  .string()
  .min(8)
  .max(72)
  .regex(/[a-zA-Z]/, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a digit');

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email,
  password,
  organizationName: z.string().trim().min(2).max(100),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(72),
});

export type RegisterBody = z.infer<typeof registerSchema>;
export type LoginBody = z.infer<typeof loginSchema>;
