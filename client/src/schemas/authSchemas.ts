import { z } from 'zod';
import { requiredText } from './fields';

const email = z
  .string()
  .trim()
  .min(1, 'Введіть email')
  .max(254, 'Email задовгий')
  .pipe(z.email('Некоректний email'));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Введіть пароль').max(72, 'Максимум 72 символи'),
});

export const registerSchema = z.object({
  name: requiredText("Введіть ім'я"),
  organizationName: requiredText('Введіть назву компанії'),
  email,
  password: z
    .string()
    .min(1, 'Введіть пароль')
    .min(8, 'Мінімум 8 символів')
    .max(72, 'Максимум 72 символи')
    .regex(/[a-zA-Z]/, 'Додайте хоча б одну латинську літеру')
    .regex(/\d/, 'Додайте хоча б одну цифру'),
});
