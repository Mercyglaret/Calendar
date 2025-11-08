export type EventCategory = 'work' | 'personal' | 'meeting' | 'break' | 'other';

export interface CalendarEvent {
  _id?: string;
  title: string;
  description: string;
  startTime: Date | string;
  endTime: Date | string;
  participants: string[];
  category: EventCategory;
  color: string;
  location?: string;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CheckConflictRequest {
  startTime: Date | string;
  endTime: Date | string;
  participants: string[];
  bufferTime?: number;
}

export interface CheckConflictResponse {
  hasConflict: boolean;
  conflicts: Array<{
    participant: string;
    conflictingEvent: {
      id: string;
      title: string;
      startTime: Date;
      endTime: Date;
    };
  }>;
}

export interface SuggestTimesRequest {
  date: Date | string;
  durationMinutes: number;
  participants: string[];
}

export interface SuggestTimesResponse {
  suggestions: Array<{
    startTime: Date | string;
    endTime: Date | string;
  }>;
}

export const CATEGORY_COLORS: Record<EventCategory, string> = {
  work: '#3b82f6',
  personal: '#10b981',
  meeting: '#f97316',
  break: '#eab308',
  other: '#6366f1',
};
