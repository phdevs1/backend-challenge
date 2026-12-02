// api/src/clinics/clinics.repository.ts
import type { Clinic, CreateClinicData } from './clinic.js';
import type { PrismaClient } from '../shared/db/prisma.js';
import type { Prisma } from '../shared/db/generated/client.js';

const clinicFields = {
  id: true,
  name: true,
  timezone: true,
} satisfies Prisma.ClinicSelect;

export class ClinicsRepository {
  constructor(private readonly prisma: PrismaClient) {}

  create(data: CreateClinicData): Promise<Clinic> {
    return this.prisma.clinic.create({ data, select: clinicFields });
  }

  findById(id: string): Promise<Clinic | null> {
    return this.prisma.clinic.findUnique({ where: { id }, select: clinicFields });
  }

  list(): Promise<Clinic[]> {
    return this.prisma.clinic.findMany({ select: clinicFields });
  }
}
