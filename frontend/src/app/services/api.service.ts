import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  CalendarEvent,
  CheckConflictRequest,
  CheckConflictResponse,
  SuggestTimesRequest,
  SuggestTimesResponse,
} from '../models/event.model';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly apiUrl = this.getApiUrl();

  constructor(private http: HttpClient) {}

  private getApiUrl(): string {
    const isDev = !this.isProduction();
    if (isDev) {
      return 'http://localhost:5000/api/events';
    }
    return '/api/events';
  }

  private isProduction(): boolean {
    return (window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1');
  }

  public createEvent(event: CalendarEvent): Observable<CalendarEvent> {
    return this.http.post<CalendarEvent>(this.apiUrl, event).pipe(catchError(this.handleError));
  }

  public getEvents(startDate?: string, endDate?: string): Observable<CalendarEvent[]> {
    let url = this.apiUrl;
    const params = new URLSearchParams();

    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);

    if (params.toString()) {
      url += `?${params.toString()}`;
    }

    return this.http.get<CalendarEvent[]>(url).pipe(catchError(this.handleError));
  }

  public getEventById(eventId: string): Observable<CalendarEvent> {
    return this.http.get<CalendarEvent>(`${this.apiUrl}/${eventId}`).pipe(catchError(this.handleError));
  }

  public updateEvent(eventId: string, event: Partial<CalendarEvent>): Observable<CalendarEvent> {
    return this.http
      .put<CalendarEvent>(`${this.apiUrl}/${eventId}`, event)
      .pipe(catchError(this.handleError));
  }

  public deleteEvent(eventId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${eventId}`).pipe(catchError(this.handleError));
  }

  public checkConflicts(request: CheckConflictRequest): Observable<CheckConflictResponse> {
    return this.http
      .post<CheckConflictResponse>(`${this.apiUrl}/check-conflicts`, request)
      .pipe(catchError(this.handleError));
  }

  public suggestTimes(request: SuggestTimesRequest): Observable<SuggestTimesResponse> {
    return this.http
      .post<SuggestTimesResponse>(`${this.apiUrl}/suggest-times`, request)
      .pipe(catchError(this.handleError));
  }

  public getHealth(): Observable<{ status: string }> {
    const healthUrl = this.isProduction() ? '/health' : 'http://localhost:5000/health';
    return this.http.get<{ status: string }>(healthUrl).pipe(catchError(this.handleError));
  }

  private handleError(error: any): Observable<never> {
    console.error('API Error:', error);
    return throwError(() => new Error(error?.error?.message || 'An error occurred'));
  }
}
