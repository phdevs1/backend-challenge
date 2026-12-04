import { cancelWithPendingReminder } from '../../shared/db/cancel-appointment.js';
import type { PrismaClient } from '../../shared/db/prisma.js';
import type {
  InboundMessagesRepository,
  InboundReply,
} from '../application/ports/inbound-messages-repository.js';

export class PrismaInboundMessagesRepository implements InboundMessagesRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async apply({ messageId, from, reply, now }: InboundReply): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const first = await tx.inboundMessage.createMany({
        data: { messageId },
        skipDuplicates: true,
      });
      if (first.count === 0 || reply === null) return;

      const lastSent = await tx.reminder.findFirst({
        where: {
          status: 'sent',
          appointment: {
            status: { not: 'cancelled' },
            startsAt: { gt: now },
            patient: { phone: from },
          },
        },
        orderBy: [{ sentAt: 'desc' }, { id: 'desc' }],
        select: { appointmentId: true },
      });
      if (!lastSent) return;

      if (reply === 'cancel') {
        await cancelWithPendingReminder(tx, lastSent.appointmentId);
      } else {
        await tx.appointment.update({
          where: { id: lastSent.appointmentId },
          data: { status: 'confirmed' },
        });
      }
    });
  }
}
