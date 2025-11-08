
## 📋 Prerequisites

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- **MongoDB** (local or MongoDB Atlas cloud instance)

## 🚀 Installation

### 1. Clone or Extract the Project

```bash
cd calendar-app
```

### 2. Install Root Dependencies

```bash
npm install
```

This installs `concurrently` which is used to run backend and frontend simultaneously during development.

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Configure Backend Environment

Edit `backend/.env` with your MongoDB connection string:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/calendar_app?retryWrites=true&w=majority
BUFFER_TIME=15
WORKING_HOURS_START=9
WORKING_HOURS_END=17
```

For local MongoDB:
```env
MONGODB_URI=mongodb://localhost:27017/calendar_app
```

### 5. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 6. Seed Sample Data (Optional)

```bash
cd ../backend
npm run seed
```

This populates the database with sample events for demonstration.

## 🏃 Running the Application

### Development Mode (Both Frontend and Backend)

From the root directory:

```bash
npm run dev
```

This starts:
- **Backend**: http://localhost:5000
- **Frontend**: http://localhost:4200

### Backend Only

```bash
cd backend
npm run dev
```

Backend runs on: http://localhost:5000

### Frontend Only

```bash
cd frontend
npm start
```

Frontend runs on: http://localhost:4200

## 🛠️ Build for Production

```bash
npm run build
```

This creates:
- **Backend build**: `backend/dist/`
- **Frontend build**: `frontend/dist/calendar-app/`

### Run Production Build

```bash
npm start
```

The Node.js server will serve the Angular frontend at http://localhost:5000

## 📁 Project Structure

```
calendar-app/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   │   └── Event.ts          # Mongoose Event model
│   │   ├── controllers/
│   │   │   └── eventController.ts # Event API logic
│   │   ├── routes/
│   │   │   └── events.ts         # API routes
│   │   ├── utils/
│   │   │   ├── conflictChecker.ts # Conflict detection logic
│   │   │   └── timeSuggester.ts  # Time suggestion algorithm
│   │   ├── seeds/
│   │   │   └── seed.ts           # Database seeding
│   │   └── server.ts             # Express server
│   ├── .env                      # Environment configuration
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── models/
│   │   │   │   └── event.model.ts # Event interfaces
│   │   │   ├── services/
│   │   │   │   ├── event.store.ts   # RxJS state management
│   │   │   │   └── api.service.ts   # Backend API calls
│   │   │   ├── components/
│   │   │   │   ├── calendar-grid/   # Calendar UI component
│   │   │   │   └── event-dialog/    # Event form component
│   │   │   ├── pages/
│   │   │   │   └── calendar-view/   # Main page
│   │   │   ├── app.component.ts     # Root component
│   │   │   └── app.routes.ts        # Routing configuration
│   │   ├── styles.scss              # Global styles
│   │   └── index.html
│   ├── angular.json
│   ├── package.json
│   └── tsconfig.json
├── package.json
└── README.md
```

## 🧪 Testing

### Run Backend Tests

```bash
cd backend
npm test
```

### Run Frontend Tests

```bash
cd frontend
npm test
```

### Run All Tests

```bash
npm test
```

## 📚 API Documentation

### Check Scheduling Conflicts

**Endpoint**: `POST /api/events/check-conflicts`

**Request**:
```json
{
  "startTime": "2024-11-15T10:00:00Z",
  "endTime": "2024-11-15T11:00:00Z",
  "participants": ["john@example.com", "jane@example.com"],
  "bufferTime": 15
}
```

**Response**:
```json
{
  "hasConflict": true,
  "conflicts": [
    {
      "participant": "john@example.com",
      "conflictingEvent": {
        "id": "507f1f77bcf86cd799439011",
        "title": "Team Standup",
        "startTime": "2024-11-15T09:30:00Z",
        "endTime": "2024-11-15T10:00:00Z"
      }
    }
  ]
}
```

### Suggest Available Times

**Endpoint**: `POST /api/events/suggest-times`

**Request**:
```json
{
  "date": "2024-11-15",
  "durationMinutes": 60,
  "participants": ["john@example.com", "jane@example.com"]
}
```

**Response**:
```json
{
  "suggestions": [
    {
      "startTime": "2024-11-15T09:00:00Z",
      "endTime": "2024-11-15T10:00:00Z"
    },
    {
      "startTime": "2024-11-15T11:00:00Z",
      "endTime": "2024-11-15T12:00:00Z"
    },
    {
      "startTime": "2024-11-15T14:00:00Z",
      "endTime": "2024-11-15T15:00:00Z"
    }
  ]
}
```

### Create Event

**Endpoint**: `POST /api/events`

**Request**:
```json
{
  "title": "Project Meeting",
  "description": "Discuss Q4 roadmap",
  "startTime": "2024-11-15T10:00:00Z",
  "endTime": "2024-11-15T11:00:00Z",
  "participants": ["john@example.com", "jane@example.com"],
  "category": "meeting",
  "color": "#f97316",
  "location": "Conference Room A"
}
```

### Get All Events

**Endpoint**: `GET /api/events`

**Query Parameters**:
- `startDate` - ISO date string (optional)
- `endDate` - ISO date string (optional)

### Get Event by ID

**Endpoint**: `GET /api/events/:id`

### Update Event

**Endpoint**: `PUT /api/events/:id`

### Delete Event

**Endpoint**: `DELETE /api/events/:id`

## 🎨 Customization

### Change Event Categories

Edit `frontend/src/app/models/event.model.ts`:
```typescript
export type EventCategory = 'work' | 'personal' | 'meeting' | 'break' | 'other' | 'your-category';
```

### Change Working Hours

Edit `backend/.env`:
```env
WORKING_HOURS_START=8
WORKING_HOURS_END=18
```

### Change Buffer Time

Edit `backend/.env`:
```env
BUFFER_TIME=30
```

### Change Colors

Edit `frontend/src/app/models/event.model.ts`:
```typescript
export const CATEGORY_COLORS: Record<EventCategory, string> = {
  work: '#3b82f6',
  personal: '#10b981',
  // Add more colors...
};
```
