import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, Subscription } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CalendarGridComponent } from '../../components/calendar-grid/calendar-grid.component';
import { EventDialogComponent } from '../../components/event-dialog/event-dialog.component';
import { CalendarEvent } from '../../models/event.model';
import { EventStoreService } from '../../services/event.store';

@Component({
  selector: 'app-calendar-view',
  standalone: true,
  imports: [CommonModule, FormsModule, CalendarGridComponent, EventDialogComponent],
  templateUrl: './calendar-view.component.html',
  styleUrls: ['./calendar-view.component.scss'],
})
export class CalendarViewComponent implements OnInit, OnDestroy {
  @ViewChild(EventDialogComponent) eventDialog!: EventDialogComponent;

  currentDate: Date = new Date();
  events: CalendarEvent[] = [];
  selectedEvent: CalendarEvent | null = null;
  showDialog = false;
  dialogMode: 'create' | 'edit' | 'view' = 'create';
  searchQuery = '';
  filterCategory: string = 'all';
  isLoading = false;

  private destroy$ = new Subject<void>();

  constructor(public eventStore: EventStoreService) {}

  ngOnInit(): void {
    this.eventStore.state$
      .pipe(takeUntil(this.destroy$))
      .subscribe((state) => {
        this.events = this.getFilteredEvents(state.events);
        this.isLoading = state.isLoading;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  previousMonth(): void {
    this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1);
  }

  nextMonth(): void {
    this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1);
  }

  goToToday(): void {
    this.currentDate = new Date();
  }

  getMonthYear(): string {
    return this.currentDate.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }

  onDateClicked(date: Date): void {
    this.showDialog = true;
    this.dialogMode = 'create';
    this.eventDialog.setDateRange(date);
  }

  onEventClicked(event: CalendarEvent): void {
    this.selectedEvent = event;
    this.showDialog = true;
    this.dialogMode = 'view';
  }

  openCreateDialog(): void {
    this.showDialog = true;
    this.dialogMode = 'create';
    const now = new Date();
    this.eventDialog.setDateRange(now);
  }

  openEditDialog(): void {
    if (this.selectedEvent) {
      this.showDialog = true;
      this.dialogMode = 'edit';
      this.eventDialog.setEvent(this.selectedEvent);
    }
  }

  closeDialog(): void {
    this.showDialog = false;
    this.selectedEvent = null;
  }

  saveEvent(): void {
    if (!this.eventDialog.isFormValid()) {
      alert('Please fill in all required fields');
      return;
    }

    const eventData = this.eventDialog.getFormData();

    if (this.dialogMode === 'create') {
      this.eventStore.addEvent(eventData);
    } else if (this.dialogMode === 'edit' && this.selectedEvent?._id) {
      this.eventStore.updateEvent(this.selectedEvent._id, eventData);
    }

    this.closeDialog();
  }

  deleteEvent(): void {
    if (
      this.selectedEvent?._id &&
      confirm(`Are you sure you want to delete "${this.selectedEvent.title}"?`)
    ) {
      this.eventStore.deleteEvent(this.selectedEvent._id);
      this.closeDialog();
    }
  }

  searchEvents(): void {
    if (this.searchQuery.trim()) {
      const results = this.eventStore.searchEvents(this.searchQuery);
      this.events = results;
    } else {
      const state = (this.eventStore as any).stateSubject.value;
      this.events = this.getFilteredEvents(state.events);
    }
  }

  getErrorMessage(): string {
    const state = (this.eventStore as any).stateSubject.value;
    return state.error || '';
  }

  filterByCategory(category: string): void {
    this.filterCategory = category;
    const state = (this.eventStore as any).stateSubject.value;
    this.events = this.getFilteredEvents(state.events);
  }

  private getFilteredEvents(events: CalendarEvent[]): CalendarEvent[] {
    let filtered = events;

    if (this.filterCategory !== 'all') {
      filtered = filtered.filter((event) => event.category === this.filterCategory);
    }

    return filtered;
  }

  getEventsByMonth(): CalendarEvent[] {
    return this.eventStore.getEventsByMonth(this.currentDate.getFullYear(), this.currentDate.getMonth());
  }

  clearAllEvents(): void {
    if (confirm('Are you sure you want to clear all events?')) {
      this.eventStore.clearAll();
    }
  }

  exportEvents(): void {
    const events = this.eventStore.getEvents();
    const dataStr = JSON.stringify(events, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `events-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  importEvents(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const events = JSON.parse(e.target?.result as string);
        if (Array.isArray(events)) {
          this.eventStore.setEvents(events);
          alert('Events imported successfully');
        }
      } catch (error) {
        alert('Error importing events');
      }
    };
    reader.readAsText(file);
  }
}
