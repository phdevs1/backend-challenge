import { DateTime } from 'luxon';

export interface ReminderTextInput {
  patientName: string;
  clinicName: string;
  startsAt: Date;
  timeZone: string;
}

/** Exact text required by the contract, with the clinic's local date and time. */
export function reminderText({
  patientName,
  clinicName,
  startsAt,
  timeZone,
}: ReminderTextInput): string {
  const local = DateTime.fromJSDate(startsAt, { zone: timeZone }).setLocale('en-US');
  return (
    `Hola ${patientName}, te recordamos tu cita en ${clinicName} el ` +
    `${local.toFormat('dd/MM/yyyy')} a las ${local.toFormat('HH:mm')}. ` +
    'Responde SI para confirmar o NO para cancelar.'
  );
}
