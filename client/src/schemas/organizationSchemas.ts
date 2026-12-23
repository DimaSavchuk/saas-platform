import { z } from 'zod';
import { requiredText } from './fields';

export const createOrganizationSchema = z.object({
  name: requiredText('Введіть назву організації'),
});

export const updateOrganizationSchema = z.object({
  name: requiredText('Введіть назву організації'),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, 'Мінімум 3 символи')
    .max(48, 'Максимум 48 символів')
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Лише латинські літери, цифри та одинарні дефіси між ними'
    ),
});

export type OrganizationFormValues = z.infer<typeof updateOrganizationSchema>;
