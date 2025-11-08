import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Event, { IEvent } from '../models/Event';
import { checkConflicts } from '../utils/conflictChecker';
import { suggestAvailableTimes } from '../utils/timeSuggester';

const BUFFER_TIME = parseInt(process.env.BUFFER_TIME || '15');
const WORKING_HOURS_START = parseInt(process.env.WORKING_HOURS_START || '9');
const WORKING_HOURS_END = parseInt(process.env.WORKING_HOURS_END || '17');

export const createEvent = async (req: Request, res: Response) => {
  try {
    const { title, description, startTime, endTime, participants, category, color, location, notes } =
      req.body;

    if (!title || !startTime || !endTime) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const conflictResult = await checkConflicts(
      new Date(startTime),
      new Date(endTime),
      participants,
      BUFFER_TIME
    );

    if (conflictResult.hasConflict) {
      return res.status(409).json({
        message: 'Scheduling conflict detected',
        conflicts: conflictResult.conflicts,
      });
    }

    const event = new Event({
      title,
      description,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      participants,
      category: category || 'work',
      color: color || '#3b82f6',
      location,
      notes,
    });

    await event.save();
    res.status(201).json(event);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const checkScheduleConflicts = async (req: Request, res: Response) => {
  try {
    const { startTime, endTime, participants, bufferTime } = req.body;

    if (!startTime || !endTime || !participants || !Array.isArray(participants)) {
      return res.status(400).json({ message: 'Missing or invalid required fields' });
    }

    const result = await checkConflicts(
      new Date(startTime),
      new Date(endTime),
      participants,
      bufferTime || BUFFER_TIME
    );

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const suggestTimes = async (req: Request, res: Response) => {
  try {
    const { date, durationMinutes, participants } = req.body;

    if (!date || !durationMinutes || !participants || !Array.isArray(participants)) {
      return res.status(400).json({ message: 'Missing or invalid required fields' });
    }

    const suggestions = await suggestAvailableTimes(
      new Date(date),
      durationMinutes,
      participants,
      WORKING_HOURS_START,
      WORKING_HOURS_END
    );

    res.json({ suggestions });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getEvents = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;

    let filter: any = {};

    if (startDate && endDate) {
      filter = {
        startTime: { $gte: new Date(startDate as string) },
        endTime: { $lte: new Date(endDate as string) },
      };
    }

    const events = await Event.find(filter).sort({ startTime: 1 });
    res.json(events);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getEventById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json(event);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, startTime, endTime, participants, category, color, location, notes } =
      req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const newStartTime = startTime ? new Date(startTime) : event.startTime;
    const newEndTime = endTime ? new Date(endTime) : event.endTime;
    const newParticipants = participants || event.participants;

    if (
      newStartTime.getTime() !== event.startTime.getTime() ||
      newEndTime.getTime() !== event.endTime.getTime() ||
      JSON.stringify(newParticipants) !== JSON.stringify(event.participants)
    ) {
      const conflictResult = await checkConflicts(
        newStartTime,
        newEndTime,
        newParticipants,
        BUFFER_TIME,
        event._id.toString()
      );

      if (conflictResult.hasConflict) {
        return res.status(409).json({
          message: 'Scheduling conflict detected',
          conflicts: conflictResult.conflicts,
        });
      }
    }

    event.title = title || event.title;
    event.description = description || event.description;
    event.startTime = newStartTime;
    event.endTime = newEndTime;
    event.participants = newParticipants;
    event.category = category || event.category;
    event.color = color || event.color;
    event.location = location || event.location;
    event.notes = notes || event.notes;

    await event.save();
    res.json(event);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const event = await Event.findByIdAndDelete(id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({ message: 'Event deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
