# Task Tracker — MERN Stack

A full-stack task tracker built with React (Vite), Express, Node.js, and MongoDB.

## Features
- ✅ Create, View, Update, Delete tasks (full CRUD)
- ✅ Form validation (frontend + backend)
- ✅ Filter tasks: All / Pending / Completed
- ✅ Priority levels with color coding (Low / Medium / High)
- ✅ Due date support
- ✅ Toggle task completion with Undo
- ✅ Cancel button when editing
- ✅ Dynamic updates without page refresh
- ✅ Responsive UI
- ✅ Environment variables via `.env`
- ✅ In-memory fallback if MongoDB is unavailable
- ✅ Dockerfiles for both frontend and backend

## Project Structure
```
Task-Tracker-main/
├── client/               # React + Vite frontend
│   ├── src/
│   │   ├── App.jsx       # Main component
│   │   └── main.jsx      # Entry point
│   ├── index.html
│   ├── vite.config.js
│   ├── nginx.conf        # SPA routing for production
│   ├── Dockerfile
│   └── .env.example
└── server/               # Express + Node.js backend
    ├── server.js
    ├── Dockerfile
    └── .env.example
```

## Run Locally

### Backend
```bash
cd server
npm install
cp .env.example .env      # Edit MONGO_URI if needed
npm start                 # or: npm run dev
```

### Frontend
```bash
cd client
npm install
cp .env.example .env      # Optional: only needed if backend isn't on localhost:5000
npm run dev
```

Frontend: http://localhost:3000  
Backend: http://localhost:5000

## Deploy with Docker

```bash
# Backend
cd server
docker build -t task-tracker-server .
docker run -p 5000:5000 -e MONGO_URI=your_mongo_uri task-tracker-server

# Frontend
cd client
docker build -t task-tracker-client .
docker run -p 80:80 task-tracker-client
```

## Environment Variables

### server/.env
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/tasktracker
```

### client/.env (optional for local dev)
```
VITE_API_URL=http://localhost:5000/api/tasks
```

## REST API Endpoints

| Method | Endpoint         | Description        |
|--------|------------------|--------------------|
| GET    | /api/tasks       | Fetch all tasks    |
| POST   | /api/tasks       | Create a new task  |
| PUT    | /api/tasks/:id   | Update a task      |
| DELETE | /api/tasks/:id   | Delete a task      |
