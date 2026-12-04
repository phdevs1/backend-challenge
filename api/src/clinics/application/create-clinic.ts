import type { Clinic, NewClinic } from '../domain/clinic.js';
import type { ClinicsRepository } from './ports/clinics-repository.js';

export class CreateClinic {
  constructor(private readonly clinics: ClinicsRepository) {}

  execute(input: NewClinic): Promise<Clinic> {
    return this.clinics.create(input);
  }
}
