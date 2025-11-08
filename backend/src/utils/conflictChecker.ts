import { Types } from 'mongoose';
import Event from '../models/Event';

interface ConflictResult {
  hasConflict: boolean;
  conflicts: Array<{
    participant: string;
    conflictingEvent: any;
  }>;
}

export async function checkConflicts(
  startTime: Date,
  endTime: Date,
  participants: string[],
  bufferTimeMinutes: number = 15,
  excludeEventId?: string
): Promise<ConflictResult> {
  const conflicts = [];

  for (const participant of participants) {
    const bufferMs = bufferTimeMinutes * 60 * 1000;

    const query: Record<string, unknown> = {
      participants: participant,
      $or: [
        {
          startTime: { $lt: new Date(endTime.getTime() + bufferMs) },
          endTime: { $gt: new Date(startTime.getTime() - bufferMs) },
        },
      ],
    };

    if (excludeEventId && Types.ObjectId.isValid(excludeEventId)) {
      query._id = { $ne: new Types.ObjectId(excludeEventId) };
    }

    const overlappingEvents = await Event.find(query);

    for (const event of overlappingEvents) {
      const eventStart = new Date(event.startTime.getTime() - bufferMs);
      const eventEnd = new Date(event.endTime.getTime() + bufferMs);

      if (startTime < eventEnd && endTime > eventStart) {
        conflicts.push({
          participant,
          conflictingEvent: {
            id: event._id,
            title: event.title,
            startTime: event.startTime,
            endTime: event.endTime,
          },
        });
      }
    }
  }

  return {
    hasConflict: conflicts.length > 0,
    conflicts,
  };
}
