import { NotFoundError } from '../../shared/errors.js';
import type { NewPatient, Patient } from '../domain/patient.js';
import type { PatientsRepository } from './ports/patients-repository.js';
import type { ClinicLookup } from './ports/lookups.js';

export class CreatePatient {
  constructor(
    private readonly patients: PatientsRepository,
    private readonly clinics: ClinicLookup,
  ) {}

  async execute(input: NewPatient): Promise<Patient> {
    const clinic = await this.clinics.findById(input.clinicId);
    if (!clinic) throw new NotFoundError('Clinic not found');
    return this.patients.create(input);
  }
}
