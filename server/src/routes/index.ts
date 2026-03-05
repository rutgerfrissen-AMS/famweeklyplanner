import { Router } from 'express';
import { eventsRouter } from './events';

export const apiRouter = Router();

apiRouter.use('/events', eventsRouter);
