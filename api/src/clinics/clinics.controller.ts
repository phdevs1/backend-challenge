// api/src/clinics/clinics.controller.ts
import type { Request, Response } from 'express';
import type { ClinicsService } from './clinics.service.js';
import { parseInput } from '../shared/validation.js';
import { createClinicSchema } from './clinic.schema.js';

export class ClinicsController {
  constructor(private readonly clinics: ClinicsService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const input = parseInput(createClinicSchema, req.body);
    res.status(201).json(await this.clinics.create(input));
  };

  list = async (req: Request, res: Response): Promise<void> => {
    res.status(200).json(await this.clinics.list());
  };
}
