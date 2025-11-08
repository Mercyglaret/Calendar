import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Event from '../models/Event';

dotenv.config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/calendar_app');
    console.log('Connected to MongoDB');

    await Event.deleteMany({});
    console.log('Cleared existing events');

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const sampleEvents = [
      {
        title: 'Team Standup',
        description: 'Daily team sync',
        startTime: new Date(today.getTime() + 9 * 60 * 60 * 1000),
        endTime: new Date(today.getTime() + 9.5 * 60 * 60 * 1000),
        participants: ['john@example.com', 'jane@example.com', 'bob@example.com'],
        category: 'meeting',
        color: '#ef4444',
        location: 'Conference Room A',
      },
      {
        title: 'Project Planning',
        description: 'Q4 project planning session',
        startTime: new Date(today.getTime() + 10 * 60 * 60 * 1000),
        endTime: new Date(today.getTime() + 11 * 60 * 60 * 1000),
        participants: ['john@example.com', 'jane@example.com'],
        category: 'meeting',
        color: '#f97316',
        location: 'Zoom',
      },
      {
        title: 'Lunch Break',
        description: 'Lunch time',
        startTime: new Date(today.getTime() + 12 * 60 * 60 * 1000),
        endTime: new Date(today.getTime() + 13 * 60 * 60 * 1000),
        participants: ['john@example.com'],
        category: 'break',
        color: '#eab308',
      },
      {
        title: 'Code Review',
        description: 'Review pull requests',
        startTime: new Date(today.getTime() + 14 * 60 * 60 * 1000),
        endTime: new Date(today.getTime() + 15 * 60 * 60 * 1000),
        participants: ['john@example.com', 'bob@example.com'],
        category: 'work',
        color: '#3b82f6',
      },
      {
        title: 'Client Meeting',
        description: 'Quarterly review',
        startTime: new Date(today.getTime() + 15 * 60 * 60 * 1000),
        endTime: new Date(today.getTime() + 16 * 60 * 60 * 1000),
        participants: ['jane@example.com', 'bob@example.com'],
        category: 'meeting',
        color: '#8b5cf6',
        location: 'Conference Room B',
      },
      {
        title: 'Personal Appointment',
        description: 'Dentist appointment',
        startTime: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000 + 9.5 * 60 * 60 * 1000),
        endTime: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000 + 10 * 60 * 60 * 1000),
        participants: ['john@example.com'],
        category: 'personal',
        color: '#10b981',
      },
      {
        title: 'Team Building',
        description: 'Monthly team outing',
        startTime: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000),
        endTime: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000 + 16 * 60 * 60 * 1000),
        participants: ['john@example.com', 'jane@example.com', 'bob@example.com'],
        category: 'meeting',
        color: '#06b6d4',
        location: 'Central Park',
      },
    ];

    await Event.insertMany(sampleEvents);
    console.log('Seed data inserted successfully');

    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
