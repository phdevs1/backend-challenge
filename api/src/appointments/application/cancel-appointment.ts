import { NotFoundError } from '../../shared/errors.js';
import type { Appointment } from '../domain/appointment.js';
import type { AppointmentsRepository } from './ports/appointments-repository.js';

export class CancelAppointment {
  constructor(private readonly appointments: AppointmentsRepository) {}

  async execute(id: string): Promise<Appointment> {
    const cancelled = await this.appointments.cancel(id);
    if (!cancelled) throw new NotFoundError('Appointment not found');
    return cancelled;
  }
}
