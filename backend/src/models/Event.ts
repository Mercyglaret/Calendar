import mongoose, { Schema, Document } from 'mongoose';

export interface IEvent extends Document {
  title: string;
  description: string;
  startTime: Date;
  endTime: Date;
  participants: string[];
  category: 'work' | 'personal' | 'meeting' | 'break' | 'other';
  color: string;
  location?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<IEvent>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
    participants: [
      {
        type: String,
        required: true,
      },
    ],
    category: {
      type: String,
      enum: ['work', 'personal', 'meeting', 'break', 'other'],
      default: 'work',
    },
    color: {
      type: String,
      default: '#3b82f6',
    },
    location: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ startTime: 1, endTime: 1, participants: 1 });

export default mongoose.model<IEvent>('Event', eventSchema);
