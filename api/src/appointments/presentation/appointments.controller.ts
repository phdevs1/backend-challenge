import type { Request, Response } from 'express';
import { z } from 'zod';
import type { CancelAppointment } from '../application/cancel-appointment.js';
import type { CreateAppointment } from '../application/create-appointment.js';
import type { GetAppointment } from '../application/get-appointment.js';
import type { RescheduleAppointment } from '../application/reschedule-appointment.js';
import { isoDateTime } from '../../shared/schemas.js';
import { parseInput } from '../../shared/validation.js';

const idParams = z.object({ id: z.string().min(1) });
const createAppointmentBody = z.object({
  clinicId: z.string().min(1),
  patientId: z.string().min(1),
  startsAt: isoDateTime,
});
const rescheduleBody = z.object({ startsAt: isoDateTime });

export interface AppointmentUseCases {
  create: CreateAppointment;
  get: GetAppointment;
  reschedule: RescheduleAppointment;
  cancel: CancelAppointment;
}

export class AppointmentsController {
  constructor(private readonly useCases: AppointmentUseCases) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const input = parseInput(createAppointmentBody, req.body);
    res.status(201).json(await this.useCases.create.execute(input));
  };

  get = async (req: Request, res: Response): Promise<void> => {
    const { id } = parseInput(idParams, req.params);
    res.json(await this.useCases.get.execute(id));
  };

  reschedule = async (req: Request, res: Response): Promise<void> => {
    const { id } = parseInput(idParams, req.params);
    const { startsAt } = parseInput(rescheduleBody, req.body);
    res.json(await this.useCases.reschedule.execute(id, startsAt));
  };

  cancel = async (req: Request, res: Response): Promise<void> => {
    const { id } = parseInput(idParams, req.params);
    res.json(await this.useCases.cancel.execute(id));
  };
}
