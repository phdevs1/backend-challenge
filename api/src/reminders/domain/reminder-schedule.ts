import { DateTime } from 'luxon';

/** Reminders go out from 09:00 to 21:00 (clinic time), both ends included; nothing outside. */
const OPENS_AT_HOUR = 9;
const CLOSES_AT_HOUR = 21;

export interface ReminderScheduleInput {
  startsAt: Date;
  /** IANA zone of the clinic. */
  timeZone: string;
  /** Service time when the appointment is created or rescheduled. */
  now: Date;
}

export interface ReminderSchedule {
  scheduledFor: Date;
  /** The send time is not before the appointment: the reminder is created as `skipped`/`too_late`. */
  tooLate: boolean;
}

/**
 * When the reminder of an appointment goes out:
 * 1. Same local time the day before, in the clinic's zone (so it follows DST changes).
 * 2. If that moment already passed, now.
 * 3. Never outside 09:00-21:00 local (both included): it moves to the next 09:00.
 * 4. If the result is not before the appointment starts, it is too late.
 */
export function computeReminderSchedule({
  startsAt,
  timeZone,
  now,
}: ReminderScheduleInput): ReminderSchedule {
  // A calendar day back (same wall-clock time, not 24 hours); appointments count in whole minutes.
  const dayBefore = DateTime.fromJSDate(startsAt, { zone: timeZone })
    .startOf('minute')
    .minus({ days: 1 })
    .toJSDate();
  const candidate = dayBefore < now ? now : dayBefore;
  const scheduledFor = outOfQuietHours(candidate, timeZone);
  return { scheduledFor, tooLate: scheduledFor >= startsAt };
}

function outOfQuietHours(instant: Date, timeZone: string): Date {
  const day = DateTime.fromJSDate(instant, { zone: timeZone }).startOf('day');
  const opens = day.set({ hour: OPENS_AT_HOUR }).toJSDate();
  const closes = day.set({ hour: CLOSES_AT_HOUR }).toJSDate();

  if (instant < opens) return opens;
  if (instant <= closes) return instant;
  return day.plus({ days: 1 }).set({ hour: OPENS_AT_HOUR }).toJSDate();
}
