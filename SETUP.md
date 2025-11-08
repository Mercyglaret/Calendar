# CalendarApp - Quick Setup Guide

## ⚡ Quick Start (5 minutes)

### Step 1: Prerequisites
- Install Node.js v18+ from https://nodejs.org/
- MongoDB running locally or MongoDB Atlas account
- Git

### Step 2: Install Dependencies

```bash
# Install all dependencies
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

### Step 3: Configure Backend

Create or update `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/calendar_app
BUFFER_TIME=15
WORKING_HOURS_START=9
WORKING_HOURS_END=17
```

**For MongoDB Atlas Cloud:**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/calendar_app?retryWrites=true&w=majority
```

### Step 4: Seed Sample Data (Optional)

```bash
cd backend
npm run seed
cd ..
```

### Step 5: Start Development Server

From root directory:

```bash
npm run dev
```

This will start:
- Backend: http://localhost:5000
- Frontend: http://localhost:4200

## 📂 Project Files Overview

### Backend Files
- `backend/src/models/Event.ts` - MongoDB Event schema
- `backend/src/controllers/eventController.ts` - API logic
- `backend/src/routes/events.ts` - API endpoints
- `backend/src/utils/conflictChecker.ts` - Conflict detection
- `backend/src/utils/timeSuggester.ts` - Time suggestion algorithm
- `backend/src/server.ts` - Express server setup

### Frontend Files
- `frontend/src/app/services/event.store.ts` - RxJS state management
- `frontend/src/app/services/api.service.ts` - Backend API calls
- `frontend/src/app/components/calendar-grid/` - Calendar UI
- `frontend/src/app/components/event-dialog/` - Event form
- `frontend/src/app/pages/calendar-view/` - Main page

## 🧪 Running Tests

```bash
# Backend tests
cd backend && npm test && cd ..

# Frontend tests
cd frontend && npm test && cd ..

# All tests
npm test
```

## 🏗️ Building for Production

```bash
npm run build
```

Then run production server:

```bash
npm start
```

Server runs on http://localhost:5000 and serves both backend API and Angular frontend.

## 🔧 Common Commands

```bash
# Development
npm run dev              # Start backend + frontend

# Backend only
cd backend && npm run dev

# Frontend only
cd frontend && npm start

# Build
npm run build

# Production
npm start

# Seed database
cd backend && npm run seed

# Lint backend
cd backend && npm run lint

# Export events
# Click "Export" button in calendar UI

# Import events
# Click "Import" button in calendar UI
```

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB service is running
- Check connection string in `backend/.env`
- For cloud: Verify IP whitelist in MongoDB Atlas

### Port 5000/4200 in Use
Windows: `taskkill /PID <pid> /F`
Mac/Linux: `kill -9 <pid>`

### Node Modules Issues
```bash
rm -rf node_modules package-lock.json
npm install
```

## 🎨 API Endpoints

- `POST /api/events` - Create event
- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get event by ID
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event
- `POST /api/events/check-conflicts` - Check for conflicts
- `POST /api/events/suggest-times` - Suggest available times

## 📚 File Structure

```
calendar-app/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── seeds/
│   │   └── server.ts
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── models/
│   │   │   ├── services/
│   │   │   ├── components/
│   │   │   └── pages/
│   │   └── styles.scss
│   └── package.json
├── package.json
├── README.md
└── SETUP.md
```

## ✨ Features Demo

1. **View Calendar** - Navigate months with arrow buttons
2. **Create Event** - Click date or "New Event" button
3. **Edit Event** - Click event to view, then click Edit
4. **Delete Event** - Click event, then Delete button
5. **Search** - Type in search box to find events
6. **Filter** - Click category buttons to filter
7. **Export/Import** - Download or upload events as JSON

## 🚀 Next Steps

1. Read full README.md for comprehensive documentation
2. Explore backend code in `backend/src/`
3. Check Angular components in `frontend/src/app/`
4. Customize colors, categories, working hours in config files
5. Deploy to cloud (Heroku, Vercel, AWS, etc.)

---

**Need help?** Check README.md for detailed documentation and API reference.
