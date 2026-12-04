import type { AttemptResult } from '../../domain/delivery.js';
import type { SkipReason } from '../../domain/reminder.js';

/** A reminder claimed by a job pass, with what is needed to decide and write its message. */
export interface DueReminder {
  id: string;
  /** Provider calls already made. */
  attempts: number;
  startsAt: Date;
  timeZone: string;
  clinicName: string;
  patientName: string;
  phone: string | null;
  acceptsReminders: boolean;
}

export interface RemindersRepository {
  /**
   * Takes up to `limit` pending reminders that are due at `now` and not held by another pass.
   * Two passes never get the same reminder.
   */
  claimDue(now: Date, limit: number): Promise<DueReminder[]>;
  /** Only touches a reminder that is still pending (it may have been cancelled meanwhile). */
  finishSkipped(id: string, skipReason: SkipReason): Promise<void>;
  /** Records one more provider call and its result. */
  finishAttempt(id: string, result: AttemptResult): Promise<void>;
}
