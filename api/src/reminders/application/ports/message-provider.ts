import type { SendOutcome } from '../../domain/delivery.js';

export interface OutgoingMessage {
  to: string;
  text: string;
  /** Same key on every attempt of a reminder: the provider does not send it twice. */
  idempotencyKey: string;
}

/** The only door to the messaging provider; tests replace it with a fake. */
export interface MessageProvider {
  send(message: OutgoingMessage): Promise<SendOutcome>;
}
