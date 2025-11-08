import { checkConflicts } from './conflictChecker';
import Event from '../models/Event';

jest.mock('../models/Event');

describe('Conflict Checker', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should detect no conflicts when no overlapping events exist', async () => {
    (Event.find as jest.Mock).mockResolvedValue([]);

    const result = await checkConflicts(
      new Date('2024-11-15T10:00:00'),
      new Date('2024-11-15T11:00:00'),
      ['john@example.com'],
      15
    );

    expect(result.hasConflict).toBe(false);
    expect(result.conflicts.length).toBe(0);
  });

  it('should detect conflicts with overlapping events', async () => {
    const mockEvent = {
      _id: '123',
      title: 'Existing Event',
      startTime: new Date('2024-11-15T09:30:00'),
      endTime: new Date('2024-11-15T10:30:00'),
    };

    (Event.find as jest.Mock).mockResolvedValue([mockEvent]);

    const result = await checkConflicts(
      new Date('2024-11-15T10:00:00'),
      new Date('2024-11-15T11:00:00'),
      ['john@example.com'],
      15
    );

    expect(result.hasConflict).toBe(true);
    expect(result.conflicts.length).toBeGreaterThan(0);
  });

  it('should apply buffer time correctly', async () => {
    (Event.find as jest.Mock).mockResolvedValue([]);

    const startTime = new Date('2024-11-15T10:00:00');
    const endTime = new Date('2024-11-15T11:00:00');
    const bufferTime = 30;

    const result = await checkConflicts(startTime, endTime, ['john@example.com'], bufferTime);

    expect(Event.find).toHaveBeenCalled();
    const queryCall = (Event.find as jest.Mock).mock.calls[0][0];
    expect(queryCall).toHaveProperty('$or');
  });
});
