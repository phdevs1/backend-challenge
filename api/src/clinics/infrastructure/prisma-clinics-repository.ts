import type { PrismaClient } from '../../shared/db/prisma.js';
import type { Prisma } from '../../shared/db/generated/client.js';
import type { Clinic, NewClinic } from '../domain/clinic.js';
import type { ClinicsRepository } from '../application/ports/clinics-repository.js';

const clinicFields = {
  id: true,
  name: true,
  timezone: true,
} satisfies Prisma.ClinicSelect;

export class PrismaClinicsRepository implements ClinicsRepository {
  constructor(private readonly prisma: PrismaClient) {}

  create(data: NewClinic): Promise<Clinic> {
    return this.prisma.clinic.create({ data, select: clinicFields });
  }

  findById(id: string): Promise<Clinic | null> {
    return this.prisma.clinic.findUnique({ where: { id }, select: clinicFields });
  }

  list(): Promise<Clinic[]> {
    return this.prisma.clinic.findMany({ select: clinicFields });
  }
}
