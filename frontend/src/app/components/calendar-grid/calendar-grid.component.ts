import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CalendarEvent } from '../../models/event.model';

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  events: CalendarEvent[];
  isToday: boolean;
}

@Component({
  selector: 'app-calendar-grid',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './calendar-grid.component.html',
  styleUrls: ['./calendar-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarGridComponent implements OnChanges {
  @Input() currentDate: Date = new Date();
  @Input() events: CalendarEvent[] = [];

  @Output() dateClicked = new EventEmitter<Date>();
  @Output() eventClicked = new EventEmitter<CalendarEvent>();

  calendarDays: CalendarDay[] = [];
  weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['currentDate'] || changes['events']) {
      this.generateCalendarGrid();
    }
  }

  private generateCalendarGrid(): void {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    this.calendarDays = [];

    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);

      const isCurrentMonth = date.getMonth() === month;
      const isToday =
        date.toDateString() === today.toDateString();

      const dayEvents = this.events.filter((event) => {
        const eventDate = new Date(event.startTime);
        return eventDate.toDateString() === date.toDateString();
      });

      this.calendarDays.push({
        date: new Date(date),
        isCurrentMonth,
        events: dayEvents,
        isToday,
      });
    }
  }

  onDateClick(day: CalendarDay): void {
    this.dateClicked.emit(day.date);
  }

  onEventClick(event: CalendarEvent, $event: Event): void {
    $event.stopPropagation();
    this.eventClicked.emit(event);
  }

  getEventColor(event: CalendarEvent): string {
    return event.color || '#3b82f6';
  }

  getFormattedTime(event: CalendarEvent): string {
    const start = new Date(event.startTime);
    return start.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }
}
