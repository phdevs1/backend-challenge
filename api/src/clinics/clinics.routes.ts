// api/src/clinics/clinics.routes.ts
import { Router } from 'express';
import type { ClinicsController } from './clinics.controller.js';

export function clinicsRoutes(controller: ClinicsController): Router {
  const router = Router();
  router.post('/clinics', controller.create);
  router.get('/clinics', controller.list);
  return router;
}
