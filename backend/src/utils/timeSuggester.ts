import Event from '../models/Event';

interface TimeSuggestion {
  startTime: Date;
  endTime: Date;
}

export async function suggestAvailableTimes(
  requestedDate: Date,
  durationMinutes: number,
  participants: string[],
  workingHoursStart: number = 9,
  workingHoursEnd: number = 17
): Promise<TimeSuggestion[]> {
  const suggestions: TimeSuggestion[] = [];
  const durationMs = durationMinutes * 60 * 1000;

  const dayStart = new Date(requestedDate);
  dayStart.setHours(workingHoursStart, 0, 0, 0);

  const dayEnd = new Date(requestedDate);
  dayEnd.setHours(workingHoursEnd, 0, 0, 0);

  const allEvents = await Event.find({
    participants: { $in: participants },
    startTime: { $gte: dayStart, $lt: dayEnd },
  }).sort({ startTime: 1 });

  const occupiedSlots: Array<{ start: Date; end: Date }> = allEvents.map((e) => ({
    start: new Date(e.startTime),
    end: new Date(e.endTime),
  }));

  let currentTime = new Date(dayStart);

  while (currentTime.getTime() + durationMs <= dayEnd.getTime()) {
    const slotEnd = new Date(currentTime.getTime() + durationMs);

    let isAvailable = true;
    for (const slot of occupiedSlots) {
      if (currentTime < slot.end && slotEnd > slot.start) {
        isAvailable = false;
        break;
      }
    }

    if (isAvailable) {
      suggestions.push({
        startTime: new Date(currentTime),
        endTime: new Date(slotEnd),
      });

      if (suggestions.length === 3) {
        break;
      }
    }

    currentTime = new Date(currentTime.getTime() + 30 * 60 * 1000);
  }

  if (suggestions.length < 3) {
    const nextDay = new Date(requestedDate);
    nextDay.setDate(nextDay.getDate() + 1);
    nextDay.setHours(workingHoursStart, 0, 0, 0);

    const nextDayEnd = new Date(nextDay);
    nextDayEnd.setHours(workingHoursEnd, 0, 0, 0);

    const nextDayEvents = await Event.find({
      participants: { $in: participants },
      startTime: { $gte: nextDay, $lt: nextDayEnd },
    }).sort({ startTime: 1 });

    const nextDayOccupiedSlots: Array<{ start: Date; end: Date }> =
      nextDayEvents.map((e) => ({
        start: new Date(e.startTime),
        end: new Date(e.endTime),
      }));

    let nextDayTime = new Date(nextDay);
    while (
      nextDayTime.getTime() + durationMs <= nextDayEnd.getTime() &&
      suggestions.length < 3
    ) {
      const slotEnd = new Date(nextDayTime.getTime() + durationMs);

      let isAvailable = true;
      for (const slot of nextDayOccupiedSlots) {
        if (nextDayTime < slot.end && slotEnd > slot.start) {
          isAvailable = false;
          break;
        }
      }

      if (isAvailable) {
        suggestions.push({
          startTime: new Date(nextDayTime),
          endTime: new Date(slotEnd),
        });
      }

      nextDayTime = new Date(nextDayTime.getTime() + 30 * 60 * 1000);
    }
  }

  return suggestions.slice(0, 3);
}
