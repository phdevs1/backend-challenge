import { CancelAppointment } from './appointments/application/cancel-appointment.js';
import { CreateAppointment } from './appointments/application/create-appointment.js';
import { GetAppointment } from './appointments/application/get-appointment.js';
import { RescheduleAppointment } from './appointments/application/reschedule-appointment.js';
import { PrismaAppointmentsRepository } from './appointments/infrastructure/prisma-appointments-repository.js';
import { AppointmentsController } from './appointments/presentation/appointments.controller.js';
import { CreateClinic } from './clinics/application/create-clinic.js';
import { ListClinics } from './clinics/application/list-clinics.js';
import { PrismaClinicsRepository } from './clinics/infrastructure/prisma-clinics-repository.js';
import { ClinicsController } from './clinics/presentation/clinics.controller.js';
import { HealthController } from './health/health.controller.js';
import { HandleInboundMessage } from './inbound/application/handle-inbound-message.js';
import { PrismaInboundMessagesRepository } from './inbound/infrastructure/prisma-inbound-messages-repository.js';
import { InboundController } from './inbound/presentation/inbound.controller.js';
import { CreatePatient } from './patients/application/create-patient.js';
import { PrismaPatientsRepository } from './patients/infrastructure/prisma-patients-repository.js';
import { PatientsController } from './patients/presentation/patients.controller.js';
import { TestClockController } from './test-clock/test-clock.controller.js';
import { SystemClock, type TestClock } from './shared/clock.js';
import { isDatabaseUp, type PrismaClient } from './shared/db/prisma.js';
import type { MessageProvider } from './reminders/application/ports/message-provider.js';
import { RunDueReminders } from './reminders/application/run-due-reminders.js';
import { PrismaRemindersRepository } from './reminders/infrastructure/prisma-reminders-repository.js';
import { RemindersController } from './reminders/presentation/reminders.controller.js';

/** Controllers already wired; the router mounts them and tests can build them with fakes inside. */
export interface Controllers {
  health: HealthController;
  clinics: ClinicsController;
  appointments: AppointmentsController;
  patients: PatientsController;
  reminders: RemindersController;
  inbound: InboundController;
  /** Only present with CLOCK_MODE=test; without it `PUT /test/clock` does not exist (404). */
  testClock?: TestClockController | undefined;
}

export interface WiringDeps {
  prisma: PrismaClient;
  messageProvider: MessageProvider;
  /** Set only with CLOCK_MODE=test. */
  testClock?: TestClock | undefined;
}

/**
 * Composition root: the only place that creates repositories, services and controllers and
 * connects them. main.ts uses it with the real database; integration tests with the test one.
 */
export function createControllers({ prisma, messageProvider, testClock }: WiringDeps): Controllers {
  const clinicsRepository = new PrismaClinicsRepository(prisma);
  const patientsRepository = new PrismaPatientsRepository(prisma);
  const appointmentsRepository = new PrismaAppointmentsRepository(prisma);
  const clock = testClock ?? new SystemClock();

  return {
    health: new HealthController(() => isDatabaseUp(prisma)),
    clinics: new ClinicsController({
      create: new CreateClinic(clinicsRepository),
      list: new ListClinics(clinicsRepository),
    }),
    patients: new PatientsController({
      create: new CreatePatient(patientsRepository, clinicsRepository),
    }),
    appointments: new AppointmentsController({
      create: new CreateAppointment(
        appointmentsRepository,
        clinicsRepository,
        patientsRepository,
        clock,
      ),
      get: new GetAppointment(appointmentsRepository),
      reschedule: new RescheduleAppointment(appointmentsRepository, clinicsRepository, clock),
      cancel: new CancelAppointment(appointmentsRepository),
    }),
    reminders: new RemindersController(
      new RunDueReminders(new PrismaRemindersRepository(prisma), messageProvider, clock),
    ),
    inbound: new InboundController({
      handle: new HandleInboundMessage(new PrismaInboundMessagesRepository(prisma), clock),
    }),
    testClock: testClock && new TestClockController(testClock),
  };
}
