import { MessageChannel, MessageStatus, UserRole } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import { commsRoles } from '../lib/roles.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';

export const commsRouter = Router();

commsRouter.get('/messages', requireAuth({ roles: commsRoles }), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ messages: await prisma.outboundMessage.findMany({ where: { schoolId: request.auth!.schoolId }, orderBy: { createdAt: 'desc' } }) });
  } catch (error) { next(error); }
});

commsRouter.post('/messages', requireAuth({ roles: commsRoles }), async (request: AuthenticatedRequest, response, next) => {
  try {
    const input = z.object({
      subject: z.string().min(2),
      content: z.string().min(2),
      channel: z.nativeEnum(MessageChannel),
      targetAudience: z.string().min(2),
      recipientCount: z.number().int().min(0),
      senderName: z.string().min(2),
      phones: z.array(z.string()).optional(),
    }).parse(request.body);

    let status: MessageStatus = MessageStatus.SENT;
    if (input.channel === MessageChannel.SMS && env.NEXTSMS_API_TOKEN && input.phones?.length) {
      const results = await Promise.all(input.phones.map(async (phone) => {
        const responseSms = await fetch(`${env.NEXTSMS_BASE_URL}/text/single`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${env.NEXTSMS_API_TOKEN}`, Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ from: env.NEXTSMS_SENDER_ID, to: phone, text: `${input.subject}: ${input.content}` }),
        });
        return responseSms.ok;
      }));
      status = results.every(Boolean) ? MessageStatus.DELIVERED : MessageStatus.FAILED;
    }

    const message = await prisma.outboundMessage.create({
      data: { schoolId: request.auth!.schoolId, subject: input.subject, content: input.content, channel: input.channel, targetAudience: input.targetAudience, recipientCount: input.recipientCount, senderName: input.senderName, status },
    });
    response.status(201).json({ message });
  } catch (error) { next(error); }
});

commsRouter.get('/notifications', requireAuth(), async (request: AuthenticatedRequest, response, next) => {
  try {
    response.json({ notifications: await prisma.notification.findMany({ where: { schoolId: request.auth!.schoolId, OR: [{ userId: request.auth!.userId }, { userId: null }] }, orderBy: { createdAt: 'desc' } }) });
  } catch (error) { next(error); }
});

commsRouter.post('/notifications/:id/read', requireAuth(), async (request: AuthenticatedRequest, response, next) => {
  try {
    const id = z.string().cuid().parse(request.params.id);
    await prisma.notification.updateMany({ where: { id, schoolId: request.auth!.schoolId }, data: { read: true } });
    response.status(204).send();
  } catch (error) { next(error); }
});
