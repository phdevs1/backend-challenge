import type { Request, Response } from 'express';
import { z } from 'zod';
import type { CreatePatient } from '../application/create-patient.js';
import { isE164 } from '../domain/patient.js';
import { nonBlankString } from '../../shared/schemas.js';
import { parseInput } from '../../shared/validation.js';

const createPatientBody = z.object({
  clinicId: z.string().min(1),
  name: nonBlankString,
  phone: z.string().refine(isE164, 'must be an E.164 phone number').nullable().default(null),
  acceptsReminders: z.boolean(),
});

export interface PatientUseCases {
  create: CreatePatient;
}

export class PatientsController {
  constructor(private readonly useCases: PatientUseCases) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const input = parseInput(createPatientBody, req.body);
    res.status(201).json(await this.useCases.create.execute(input));
  };
}
