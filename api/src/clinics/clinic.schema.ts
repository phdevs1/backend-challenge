// api/src/clinics/clinic.schema.ts
import { z } from 'zod';
import { nonBlankString } from '../shared/schemas.js';
import { isValidTimeZone } from './clinic.js';

export const createClinicSchema = z.object({
  name: nonBlankString,
  timezone: z.string().refine(isValidTimeZone, 'must be a valid IANA time zone'),
});

export type CreateClinicDto = z.infer<typeof createClinicSchema>;
