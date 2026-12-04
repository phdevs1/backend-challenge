import type { Clinic, NewClinic } from '../../domain/clinic.js';

export interface ClinicsRepository {
  create(data: NewClinic): Promise<Clinic>;
  findById(id: string): Promise<Clinic | null>;
  list(): Promise<Clinic[]>;
}
