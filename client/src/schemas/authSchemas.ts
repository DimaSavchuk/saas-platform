import { z } from 'zod';

const email = z
  .string()
  .trim()
  .min(1, 'Введіть email')
  .max(254, 'Email задовгий')
  .pipe(z.email('Некоректний email'));

const requiredText = (emptyMessage: string) =>
  z
    .string()
    .trim()
    .min(1, emptyMessage)
    .min(2, 'Мінімум 2 символи')
    .max(100, 'Максимум 100 символів');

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
