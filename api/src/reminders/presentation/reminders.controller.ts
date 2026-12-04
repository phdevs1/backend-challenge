import type { Request, Response } from 'express';
import type { RunDueReminders } from '../application/run-due-reminders.js';

export class RemindersController {
  constructor(private readonly runDueReminders: RunDueReminders) {}

  run = async (_req: Request, res: Response): Promise<void> => {
    res.json(await this.runDueReminders.execute());
  };
}
