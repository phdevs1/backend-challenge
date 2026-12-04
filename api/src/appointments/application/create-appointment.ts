import type { Clock } from '../../shared/clock.js';
import { NotFoundError, ValidationError } from '../../shared/errors.js';
import { assertStartsInTheFuture, type Appointment } from '../domain/appointment.js';
import type { AppointmentsRepository } from './ports/appointments-repository.js';
import type { ClinicLookup, PatientLookup } from './ports/lookups.js';
import { reminderFor } from './reminder-for-appointment.js';

export interface CreateAppointmentInput {
  clinicId: string;
  patientId: string;
  startsAt: Date;
}

export class CreateAppointment {
  constructor(
    private readonly appointments: AppointmentsRepository,
    private readonly clinics: ClinicLookup,
    private readonly patients: PatientLookup,
    private readonly clock: Clock,
  ) {}

  async execute(input: CreateAppointmentInput): Promise<Appointment> {
    const clinic = await this.clinics.findById(input.clinicId);
    if (!clinic) throw new NotFoundError('Clinic not found');
    const patient = await this.patients.findById(input.patientId);
    if (!patient) throw new NotFoundError('Patient not found');
    if (patient.clinicId !== clinic.id) {
      throw new ValidationError('The patient does not belong to that clinic');
    }

    const now = this.clock.now();
    assertStartsInTheFuture(input.startsAt, now);
    return this.appointments.create(input, reminderFor(input.startsAt, clinic.timezone, now));
  }
}
