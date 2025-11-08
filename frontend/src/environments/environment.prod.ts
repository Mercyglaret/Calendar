export const environment = {
  production: true,
  apiUrl: '/api',
  baseUrl: '',
  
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
