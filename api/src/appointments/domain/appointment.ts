import type { Reminder } from '../../reminders/domain/reminder.js';
import { ConflictError, ValidationError } from '../../shared/errors.js';

export type AppointmentStatus = 'scheduled' | 'confirmed' | 'cancelled';

export interface Appointment {
  id: string;
  clinicId: string;
  patientId: string;
  startsAt: Date;
  status: AppointmentStatus;
  /** All its reminders, oldest first. */
  reminders: Reminder[];
}

/** An appointment can only be booked for a moment still ahead. */
export function assertStartsInTheFuture(startsAt: Date, now: Date): void {
  if (startsAt <= now) throw new ValidationError('startsAt must be in the future');
}

/** Only an appointment that is still ahead can move. */
export function assertCanBeRescheduled(appointment: Appointment, now: Date): void {
  if (appointment.status === 'cancelled') throw new ConflictError('The appointment is cancelled');
  if (appointment.startsAt <= now) throw new ConflictError('The appointment already started');
}
