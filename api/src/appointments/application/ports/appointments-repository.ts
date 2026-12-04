import type { NewReminder } from '../../../reminders/domain/reminder.js';
import type { Appointment } from '../../domain/appointment.js';

export interface NewAppointment {
  clinicId: string;
  patientId: string;
  startsAt: Date;
}

/** The appointment and its reminders are one unit: every change to both happens together. */
export interface AppointmentsRepository {
  /** Stores the appointment with its first reminder. */
  create(data: NewAppointment, reminder: NewReminder): Promise<Appointment>;
  findById(id: string): Promise<Appointment | null>;
  /**
   * Moves the appointment and replaces its pending reminder. Returns null when the appointment was
   * cancelled in the meantime (nothing is changed).
   */
  reschedule(id: string, startsAt: Date, reminder: NewReminder): Promise<Appointment | null>;
  /** Cancels the appointment and its pending reminder. Returns null when it does not exist. */
  cancel(id: string): Promise<Appointment | null>;
}
