import type { Prisma } from './generated/client.js';

/**
 * Cancels an appointment and its pending reminders inside the caller's transaction. Shared by
 * every way of cancelling (the API and a patient's NO), so both contexts use the same rule.
 */
export async function cancelWithPendingReminder(
  tx: Prisma.TransactionClient,
  appointmentId: string,
): Promise<void> {
  const cancelled = await tx.appointment.updateMany({
    where: { id: appointmentId, status: { not: 'cancelled' } },
    data: { status: 'cancelled' },
  });
  if (cancelled.count > 0) {
    await tx.reminder.updateMany({
      where: { appointmentId, status: 'pending' },
      data: { status: 'cancelled' },
    });
  }
}
