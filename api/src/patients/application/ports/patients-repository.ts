import type { NewPatient, Patient } from '../../domain/patient.js';

export interface PatientsRepository {
  create(data: NewPatient): Promise<Patient>;
  findById(id: string): Promise<Patient | null>;
}
