import { z } from 'zod';
import { requiredText } from './fields';

export const createOrganizationSchema = z.object({
  name: requiredText('Введіть назву організації'),
});
