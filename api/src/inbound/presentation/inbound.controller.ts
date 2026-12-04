import type { Request, Response } from 'express';
import { z } from 'zod';
import type { HandleInboundMessage } from '../application/handle-inbound-message.js';
import { isoDateTime, nonBlankString } from '../../shared/schemas.js';
import { parseInput } from '../../shared/validation.js';

const inboundMessageBody = z.object({
  messageId: nonBlankString,
  from: nonBlankString,
  text: z.string(),
  receivedAt: isoDateTime,
});

export interface InboundUseCases {
  handle: HandleInboundMessage;
}

export class InboundController {
  constructor(private readonly useCases: InboundUseCases) {}

  receive = async (req: Request, res: Response): Promise<void> => {
    const { messageId, from, text } = parseInput(inboundMessageBody, req.body);
    await this.useCases.handle.execute({ messageId, from, text });
    res.status(200).end();
  };
}
