// api/src/clinics/clinics.service.ts
import type { Clinic } from './clinic.js';
import type { CreateClinicDto } from './clinic.schema.js';
import type { ClinicsRepository } from './clinics.repository.js';

export class ClinicsService {
  constructor(private readonly clinics: ClinicsRepository) {}

  create(input: CreateClinicDto): Promise<Clinic> {
    return this.clinics.create(input);
  }

  list(): Promise<Clinic[]> {
    return this.clinics.list();
  }
}
