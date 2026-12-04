import type { Clinic } from '../domain/clinic.js';
import type { ClinicsRepository } from './ports/clinics-repository.js';

export class ListClinics {
  constructor(private readonly clinics: ClinicsRepository) {}

  execute(): Promise<Clinic[]> {
    return this.clinics.list();
  }
}
