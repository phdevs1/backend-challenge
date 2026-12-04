import type { Clock } from '../../shared/clock.js';
import { parseReply } from '../domain/reply.js';
import type { InboundMessagesRepository } from './ports/inbound-messages-repository.js';

export interface InboundMessageInput {
  messageId: string;
  from: string;
  text: string;
}

export class HandleInboundMessage {
  constructor(
    private readonly inbound: InboundMessagesRepository,
    private readonly clock: Clock,
  ) {}

  /** Never throws for a message we ignore: the provider would send it again. */
  execute({ messageId, from, text }: InboundMessageInput): Promise<void> {
    return this.inbound.apply({ messageId, from, reply: parseReply(text), now: this.clock.now() });
  }
}
