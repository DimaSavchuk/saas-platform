import { z } from 'zod';
import { requiredText } from './fields';

export const projectSchema = z.object({
  name: requiredText('Введіть назву проєкту'),
  description: z.string().trim().max(2000, 'Максимум 2000 символів'),
});

export type ProjectFormValues = z.infer<typeof projectSchema>;
