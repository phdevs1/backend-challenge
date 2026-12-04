import { initialReminder, type NewReminder } from '../../reminders/domain/reminder.js';
import { computeReminderSchedule } from '../../reminders/domain/reminder-schedule.js';

/** The reminder an appointment starts with, or gets when it is moved. */
export function reminderFor(startsAt: Date, timeZone: string, now: Date): NewReminder {
  return initialReminder(computeReminderSchedule({ startsAt, timeZone, now }));
}
