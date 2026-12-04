import type { PatientReply } from '../../domain/reply.js';

export interface InboundReply {
  messageId: string;
  /** Phone the answer came from. */
  from: string;
  /** What the patient said, or null when the text is neither SI nor NO. */
  reply: PatientReply | null;
  /** Service time: appointments that already started are not touched. */
  now: Date;
}

export interface InboundMessagesRepository {
  /**
   * Handles one provider message atomically: it is remembered by `messageId` (a repeated notice
   * does nothing) and, if it is a SI or NO, applied to the appointment that received the last
   * reminder sent to that phone. If anything fails, nothing is remembered, so a retry is processed.
   */
  apply(reply: InboundReply): Promise<void>;
}
