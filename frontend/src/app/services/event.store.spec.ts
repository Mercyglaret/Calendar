import { TestBed } from '@angular/core/testing';
import { EventStoreService } from './event.store';
import { CalendarEvent } from '../models/event.model';

describe('EventStoreService', () => {
  let service: EventStoreService;
  const mockEvent: CalendarEvent = {
    title: 'Test Event',
    description: 'Test Description',
    startTime: new Date(),
    endTime: new Date(Date.now() + 3600000),
    participants: ['test@example.com'],
    category: 'work',
    color: '#3b82f6',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    localStorage.clear();
    service = TestBed.inject(EventStoreService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should add an event', () => {
    service.addEvent(mockEvent);
    const events = service.getEvents();
    expect(events.length).toBe(1);
    expect(events[0].title).toBe('Test Event');
  });

  it('should update an event', () => {
    service.addEvent(mockEvent);
    const eventId = service.getEvents()[0]._id;
    service.updateEvent(eventId!, { title: 'Updated Event' });
    const events = service.getEvents();
    expect(events[0].title).toBe('Updated Event');
  });

  it('should delete an event', () => {
    service.addEvent(mockEvent);
    const eventId = service.getEvents()[0]._id;
    service.deleteEvent(eventId!);
    expect(service.getEvents().length).toBe(0);
  });

  it('should get events by date', () => {
    const event1 = { ...mockEvent };
    service.addEvent(event1);
    const events = service.getEventsByDate(new Date());
    expect(events.length).toBe(1);
  });

  it('should search events', () => {
    service.addEvent(mockEvent);
    const results = service.searchEvents('Test');
    expect(results.length).toBe(1);
    expect(results[0].title).toBe('Test Event');
  });

  it('should filter events by category', () => {
    service.addEvent(mockEvent);
    const personalEvent = { ...mockEvent, category: 'personal' as const };
    service.addEvent(personalEvent);
    const workEvents = service.getEventsByCategory('work');
    expect(workEvents.length).toBe(1);
  });

  it('should persist events to localStorage', () => {
    service.addEvent(mockEvent);
    const stored = localStorage.getItem('calendarAppState');
    expect(stored).toBeTruthy();
    const parsed = JSON.parse(stored!);
    expect(parsed.events.length).toBe(1);
  });

  it('should load events from localStorage', () => {
    const savedState = {
      events: [mockEvent],
      selectedEvent: null,
      isLoading: false,
      error: null,
    };
    localStorage.setItem('calendarAppState', JSON.stringify(savedState));
    const newService = new EventStoreService();
    expect(newService.getEvents().length).toBe(1);
  });

  it('should clear all events', () => {
    service.addEvent(mockEvent);
    service.clearAll();
    expect(service.getEvents().length).toBe(0);
    expect(localStorage.getItem('calendarAppState')).toBeNull();
  });
});
