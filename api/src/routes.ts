import { Router } from 'express';
import { appointmentsRoutes } from './appointments/presentation/appointments.routes.js';
import { clinicsRoutes } from './clinics/presentation/clinics.routes.js';
import { healthRoutes } from './health/health.routes.js';
import { inboundRoutes } from './inbound/presentation/inbound.routes.js';
import { patientsRoutes } from './patients/presentation/patients.routes.js';
import { remindersRoutes } from './reminders/presentation/reminders.routes.js';
import { testClockRoutes } from './test-clock/test-clock.routes.js';
import type { Controllers } from './wiring.js';

/** Every route of the API. A new endpoint adds one line here. */
export function createRouter(controllers: Controllers): Router {
  const router = Router();

  router.use(healthRoutes(controllers.health));
  router.use(clinicsRoutes(controllers.clinics));
  router.use(patientsRoutes(controllers.patients));
  router.use(appointmentsRoutes(controllers.appointments));
  router.use(remindersRoutes(controllers.reminders));
  router.use(inboundRoutes(controllers.inbound));
  if (controllers.testClock) router.use(testClockRoutes(controllers.testClock));

  return router;
}
