import { z } from 'zod';
import { isValidTimeZone } from '../domain/clinic.js';
import { nonBlankString } from '../../shared/schemas.js';

export const createClinicSchema = z.object({
  name: nonBlankString,
  timezone: z.string().refine(isValidTimeZone, 'must be a valid IANA time zone'),
});

export type CreateClinicDto = z.infer<typeof createClinicSchema>;
