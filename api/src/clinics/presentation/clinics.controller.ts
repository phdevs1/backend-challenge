import type { Request, Response } from 'express';
import type { CreateClinic } from '../application/create-clinic.js';
import type { ListClinics } from '../application/list-clinics.js';
import { parseInput } from '../../shared/validation.js';
import { createClinicSchema } from './clinic.schema.js';

export interface ClinicUseCases {
  create: CreateClinic;
  list: ListClinics;
}

export class ClinicsController {
  constructor(private readonly useCases: ClinicUseCases) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const input = parseInput(createClinicSchema, req.body);
    res.status(201).json(await this.useCases.create.execute(input));
  };

  list = async (_req: Request, res: Response): Promise<void> => {
    res.status(200).json(await this.useCases.list.execute());
  };
}
