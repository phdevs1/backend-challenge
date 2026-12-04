import type { PrismaClient } from '../../shared/db/prisma.js';
import type { NewPatient, Patient } from '../domain/patient.js';
import type { PatientsRepository } from '../application/ports/patients-repository.js';

const patientFields = {
  id: true,
  clinicId: true,
  name: true,
  phone: true,
  acceptsReminders: true,
} as const;

export class PrismaPatientsRepository implements PatientsRepository {
  constructor(private readonly prisma: PrismaClient) {}

  create(data: NewPatient): Promise<Patient> {
    return this.prisma.patient.create({ data, select: patientFields });
  }

  findById(id: string): Promise<Patient | null> {
    return this.prisma.patient.findUnique({ where: { id }, select: patientFields });
  }
}
