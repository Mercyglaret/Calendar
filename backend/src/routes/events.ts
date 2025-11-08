import { Router } from 'express';
import {
  createEvent,
  checkScheduleConflicts,
  suggestTimes,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} from '../controllers/eventController';

const router = Router();

router.post('/check-conflicts', checkScheduleConflicts);
router.post('/suggest-times', suggestTimes);
router.get('/', getEvents);
router.post('/', createEvent);
router.get('/:id', getEventById);
router.put('/:id', updateEvent);
router.delete('/:id', deleteEvent);

export default router;
