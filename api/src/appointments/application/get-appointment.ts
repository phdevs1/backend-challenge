import { NotFoundError } from '../../shared/errors.js';
import type { Appointment } from '../domain/appointment.js';
import type { AppointmentsRepository } from './ports/appointments-repository.js';

export class GetAppointment {
  constructor(private readonly appointments: AppointmentsRepository) {}

  async execute(id: string): Promise<Appointment> {
    const appointment = await this.appointments.findById(id);
    if (!appointment) throw new NotFoundError('Appointment not found');
    return appointment;
  }
}
