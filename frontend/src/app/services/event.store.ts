import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, finalize, tap } from 'rxjs/operators';
import { CalendarEvent } from '../models/event.model';
import { ApiService } from './api.service';

interface EventStoreState {
  events: CalendarEvent[];
  selectedEvent: CalendarEvent | null;
  isLoading: boolean;
  error: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class EventStoreService {
  private readonly initialState: EventStoreState = {
    events: [],
    selectedEvent: null,
    isLoading: false,
    error: null,
  };

  private readonly stateSubject = new BehaviorSubject<EventStoreState>(this.initialState);
  public readonly state$ = this.stateSubject.asObservable();

  public readonly events$ = this.state$.pipe(
    // map((state) => state.events),
    // distinctUntilChanged()
  );

  public readonly selectedEvent$ = this.state$.pipe(
    // map((state) => state.selectedEvent),
    // distinctUntilChanged()
  );

  public readonly isLoading$ = this.state$.pipe(
    // map((state) => state.isLoading),
    // distinctUntilChanged()
  );

  public readonly error$ = this.state$.pipe(
    // map((state) => state.error),
    // distinctUntilChanged()
  );

  constructor(private apiService: ApiService) {
    this.initializeEvents();
  }

  private initializeEvents(): void {
    this.loadFromAPI();
  }

  private loadFromAPI(): void {
    this.setLoading(true);
    this.apiService
      .getEvents()
      .pipe(
        tap((events) => {
          this.setState({ ...this.stateSubject.value, events });
          this.saveToLocalStorage();
        }),
        catchError((error) => {
          console.error('Failed to load events from API:', error);
          this.setError('Failed to load events');
          this.loadFromLocalStorage();
          return of([]);
        }),
        finalize(() => this.setLoading(false))
      )
      .subscribe();
  }

  public addEvent(event: CalendarEvent): void {
    this.setLoading(true);
    this.setError(null);

    this.apiService
      .createEvent(event)
      .pipe(
        tap((createdEvent) => {
          const state = this.stateSubject.value;
          const updatedEvents = [...state.events, createdEvent];
          this.setState({ ...state, events: updatedEvents });
          this.saveToLocalStorage();
        }),
        catchError((error) => {
          console.error('Failed to add event:', error);
          this.setError('Failed to create event: ' + error.message);
          return of(null);
        }),
        finalize(() => this.setLoading(false))
      )
      .subscribe();
  }

  public updateEvent(eventId: string, updates: Partial<CalendarEvent>): void {
    this.setLoading(true);
    this.setError(null);

    this.apiService
      .updateEvent(eventId, updates)
      .pipe(
        tap((updatedEvent) => {
          const state = this.stateSubject.value;
          const updatedEvents = state.events.map((event) =>
            event._id === eventId ? { ...updatedEvent } : event
          );
          this.setState({ ...state, events: updatedEvents });
          this.saveToLocalStorage();
        }),
        catchError((error) => {
          console.error('Failed to update event:', error);
          this.setError('Failed to update event: ' + error.message);
          return of(null);
        }),
        finalize(() => this.setLoading(false))
      )
      .subscribe();
  }

  public deleteEvent(eventId: string): void {
    this.setLoading(true);
    this.setError(null);

    this.apiService
      .deleteEvent(eventId)
      .pipe(
        tap(() => {
          const state = this.stateSubject.value;
          const updatedEvents = state.events.filter((event) => event._id !== eventId);
          this.setState({ ...state, events: updatedEvents });
          this.saveToLocalStorage();
        }),
        catchError((error) => {
          console.error('Failed to delete event:', error);
          this.setError('Failed to delete event: ' + error.message);
          return of(null);
        }),
        finalize(() => this.setLoading(false))
      )
      .subscribe();
  }

  public setEvents(events: CalendarEvent[]): void {
    const state = this.stateSubject.value;
    this.setState({ ...state, events });
    this.saveToLocalStorage();
  }

  public selectEvent(event: CalendarEvent | null): void {
    const state = this.stateSubject.value;
    this.setState({ ...state, selectedEvent: event });
  }

  public setLoading(isLoading: boolean): void {
    const state = this.stateSubject.value;
    this.setState({ ...state, isLoading });
  }

  public setError(error: string | null): void {
    const state = this.stateSubject.value;
    this.setState({ ...state, error });
  }

  public getEvents(): CalendarEvent[] {
    return this.stateSubject.value.events;
  }

  public getEventById(eventId: string): CalendarEvent | undefined {
    return this.stateSubject.value.events.find((event) => event._id === eventId);
  }

  public getEventsByDate(date: Date): CalendarEvent[] {
    const dateStr = date.toDateString();
    return this.stateSubject.value.events.filter((event) => {
      const eventDate = new Date(event.startTime).toDateString();
      return eventDate === dateStr;
    });
  }

  public getEventsByMonth(year: number, month: number): CalendarEvent[] {
    return this.stateSubject.value.events.filter((event) => {
      const eventDate = new Date(event.startTime);
      return eventDate.getFullYear() === year && eventDate.getMonth() === month;
    });
  }

  public searchEvents(query: string): CalendarEvent[] {
    const lowerQuery = query.toLowerCase();
    return this.stateSubject.value.events.filter(
      (event) =>
        event.title.toLowerCase().includes(lowerQuery) ||
        event.description.toLowerCase().includes(lowerQuery) ||
        event.location?.toLowerCase().includes(lowerQuery)
    );
  }

  public getEventsByCategory(category: string): CalendarEvent[] {
    return this.stateSubject.value.events.filter((event) => event.category === category);
  }

  private setState(state: EventStoreState): void {
    this.stateSubject.next(state);
  }

  private saveToLocalStorage(): void {
    const state = this.stateSubject.value;
    localStorage.setItem('calendarAppState', JSON.stringify(state));
  }

  private loadFromLocalStorage(): void {
    const saved = localStorage.getItem('calendarAppState');
    if (saved) {
      try {
        const state = JSON.parse(saved);
        this.setState(state);
      } catch (error) {
        console.error('Error loading from localStorage:', error);
      }
    }
  }

  public clearAll(): void {
    this.setState(this.initialState);
    localStorage.removeItem('calendarAppState');
  }
}
