import { cancelWithPendingReminder } from '../../shared/db/cancel-appointment.js';
import type { NewReminder } from '../../reminders/domain/reminder.js';
import type { Prisma } from '../../shared/db/generated/client.js';
import type { PrismaClient } from '../../shared/db/prisma.js';
import type { Appointment } from '../domain/appointment.js';
import type {
  AppointmentsRepository,
  NewAppointment,
} from '../application/ports/appointments-repository.js';

const appointmentSelect = {
  id: true,
  clinicId: true,
  patientId: true,
  startsAt: true,
  status: true,
  reminders: {
    select: {
      id: true,
      scheduledFor: true,
      status: true,
      attempts: true,
      sentAt: true,
      skipReason: true,
    },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
  },
} satisfies Prisma.AppointmentSelect;

export class PrismaAppointmentsRepository implements AppointmentsRepository {
  constructor(private readonly prisma: PrismaClient) {}

  create(data: NewAppointment, reminder: NewReminder): Promise<Appointment> {
    return this.prisma.appointment.create({
      data: { ...data, reminders: { create: reminder } },
      select: appointmentSelect,
    });
  }

  findById(id: string): Promise<Appointment | null> {
    return this.prisma.appointment.findUnique({ where: { id }, select: appointmentSelect });
  }

  reschedule(id: string, startsAt: Date, reminder: NewReminder): Promise<Appointment | null> {
    return this.prisma.$transaction(async (tx) => {
      const moved = await tx.appointment.updateMany({
        where: { id, status: { not: 'cancelled' } },
        data: { startsAt, status: 'scheduled' },
      });
      if (moved.count === 0) return null;

      await tx.reminder.updateMany({
        where: { appointmentId: id, status: 'pending' },
        data: { status: 'cancelled' },
      });
      await tx.reminder.create({ data: { appointmentId: id, ...reminder } });
      return tx.appointment.findUnique({ where: { id }, select: appointmentSelect });
    });
  }

  cancel(id: string): Promise<Appointment | null> {
    return this.prisma.$transaction(async (tx) => {
      await cancelWithPendingReminder(tx, id);
      return tx.appointment.findUnique({ where: { id }, select: appointmentSelect });
    });
  }
}
