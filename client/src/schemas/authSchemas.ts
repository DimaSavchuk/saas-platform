import { z } from 'zod';
import { emailField, requiredText } from './fields';

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Введіть пароль').max(72, 'Максимум 72 символи'),
});

export const registerSchema = z.object({
  name: requiredText("Введіть ім'я"),
  organizationName: requiredText('Введіть назву компанії'),
  email: emailField,
  password: z
    .string()
    .min(1, 'Введіть пароль')
    .min(8, 'Мінімум 8 символів')
    .max(72, 'Максимум 72 символи')
    .regex(/[a-zA-Z]/, 'Додайте хоча б одну латинську літеру')
    .regex(/\d/, 'Додайте хоча б одну цифру'),
});
