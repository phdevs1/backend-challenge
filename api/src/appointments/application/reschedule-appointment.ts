import type { Clock } from '../../shared/clock.js';
import { ConflictError, NotFoundError } from '../../shared/errors.js';
import {
  assertCanBeRescheduled,
  assertStartsInTheFuture,
  type Appointment,
} from '../domain/appointment.js';
import type { AppointmentsRepository } from './ports/appointments-repository.js';
import type { ClinicLookup } from './ports/lookups.js';
import { reminderFor } from './reminder-for-appointment.js';

export class RescheduleAppointment {
  constructor(
    private readonly appointments: AppointmentsRepository,
    private readonly clinics: ClinicLookup,
    private readonly clock: Clock,
  ) {}

  async execute(id: string, startsAt: Date): Promise<Appointment> {
    const appointment = await this.appointments.findById(id);
    if (!appointment) throw new NotFoundError('Appointment not found');

    const now = this.clock.now();
    assertCanBeRescheduled(appointment, now);
    assertStartsInTheFuture(startsAt, now);

    const clinic = await this.clinics.findById(appointment.clinicId);
    if (!clinic) throw new NotFoundError('Clinic not found');

    const rescheduled = await this.appointments.reschedule(
      id,
      startsAt,
      reminderFor(startsAt, clinic.timezone, now),
    );
    if (!rescheduled) throw new ConflictError('The appointment is cancelled');
    return rescheduled;
  }
}
