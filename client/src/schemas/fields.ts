import { z } from 'zod';

export const requiredText = (emptyMessage: string) =>
  z
    .string()
    .trim()
    .min(1, emptyMessage)
    .min(2, 'Мінімум 2 символи')
    .max(100, 'Максимум 100 символів');

export const emailField = z
  .string()
  .trim()
  .min(1, 'Введіть email')
  .max(254, 'Email задовгий')
  .pipe(z.email('Некоректний email'));
