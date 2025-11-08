import {
  Component,
  Inject,
  OnInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CalendarEvent, EventCategory, CATEGORY_COLORS } from '../../models/event.model';

@Component({
  selector: 'app-event-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './event-dialog.component.html',
  styleUrls: ['./event-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EventDialogComponent implements OnInit {
  eventForm!: FormGroup;
  categories: EventCategory[] = ['work', 'personal', 'meeting', 'break', 'other'];
  categoryColors = CATEGORY_COLORS;
  isEditMode = false;
  selectedColor: string = '#3b82f6';

  constructor(
    private fb: FormBuilder,
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    // Form initialization handled in constructor
  }

  private initializeForm(): void {
    this.eventForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(1)]],
      description: [''],
      startTime: ['', Validators.required],
      endTime: ['', Validators.required],
      participants: ['', Validators.required],
      category: ['work'],
      color: ['#3b82f6'],
      location: [''],
      notes: [''],
    });
  }

  setEvent(event: CalendarEvent): void {
    this.isEditMode = true;
    const startTime = this.formatDateTimeForInput(new Date(event.startTime));
    const endTime = this.formatDateTimeForInput(new Date(event.endTime));
    const participants = event.participants.join(', ');

    this.eventForm.patchValue({
      title: event.title,
      description: event.description,
      startTime,
      endTime,
      participants,
      category: event.category,
      color: event.color,
      location: event.location || '',
      notes: event.notes || '',
    });

    this.selectedColor = event.color;
  }

  setDateRange(date: Date): void {
    this.isEditMode = false;
    const startTime = this.formatDateTimeForInput(date);
    const endTime = new Date(date);
    endTime.setHours(date.getHours() + 1);
    const endTimeStr = this.formatDateTimeForInput(endTime);

    this.eventForm.reset({
      title: '',
      description: '',
      startTime,
      endTime: endTimeStr,
      participants: '',
      category: 'work',
      color: '#3b82f6',
      location: '',
      notes: '',
    });

    this.selectedColor = '#3b82f6';
  }

  private formatDateTimeForInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  getFormData(): CalendarEvent {
    const formValue = this.eventForm.value;
    return {
      title: formValue.title.trim(),
      description: formValue.description.trim(),
      startTime: new Date(formValue.startTime),
      endTime: new Date(formValue.endTime),
      participants: formValue.participants
        .split(',')
        .map((p: string) => p.trim())
        .filter((p: string) => p),
      category: formValue.category,
      color: formValue.color,
      location: formValue.location?.trim() || '',
      notes: formValue.notes?.trim() || '',
    };
  }

  isFormValid(): boolean {
    return this.eventForm.valid;
  }

  selectCategory(category: EventCategory): void {
    this.eventForm.patchValue({ category });
    this.selectedColor = CATEGORY_COLORS[category];
    this.eventForm.patchValue({ color: this.selectedColor });
  }

  selectColor(color: string): void {
    this.selectedColor = color;
    this.eventForm.patchValue({ color });
  }
}
