export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000/api',
  baseUrl: 'http://localhost:5000',
  
  calendar: {
    workingHoursStart: 9,
    workingHoursEnd: 17,
    bufferTimeMinutes: 15,
    defaultEventDurationMinutes: 60,
  },
  
  categories: ['work', 'personal', 'meeting', 'break', 'other'],
  
  colors: {
    work: '#3b82f6',
    personal: '#10b981',
    meeting: '#f97316',
    break: '#eab308',
    other: '#6366f1',
  },
};
