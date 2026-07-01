# Production-Ready Full-Stack MERN Task Tracker

A full-stack task management application built using the MERN (MongoDB, Express.js, React, Node.js) stack. The design is inspired by minimalist developer tools like Linear, Notion, and Trello, utilizing smooth animations, glassmorphism, responsive views, and robust dark/light themes.

## Features

- **JWT Authentication**: Secure user login, registration, and route protection.
- **Statistics Dashboard**: Real-time counters showing Total Tasks, Completed count (with percentages), Pending status, and High Priority active tasks.
- **Dynamic Task Interactions**: Create, Read, Update, and Delete (CRUD) tasks immediately without full-page reloads.
- **Advanced Filtering & Searching**: Filter by status and priority, and search titles in real time.
- **Sorting Options**: Sort tasks by Due Date, Priority (High > Medium > Low weightings), and Recently Created.
- **Form Validations**: Built-in limits for titles (100 chars), descriptions (500 chars), and checks preventing selecting past due dates.
- **Clean Design Details**: Custom toast alerts, loading spinners, empty-state SVGs, and transition effects.
- **Theme Selection**: Auto-persisted light and dark mode toggles.

---

## Directory Structure

```text
mern-task-tracker/
├── backend/                  # Node.js + Express API Server
│   ├── config/               # Database settings
│   ├── controllers/          # Request handlers
│   ├── middleware/           # JWT parsing & error handling
│   ├── models/               # User & Task Mongoose schemas
│   ├── routes/               # API Router endpoints
│   ├── utils/                # JWT utilities
│   ├── server.js             # Main server entrypoint
│   └── .env.example          # Environment variables template
│
└── frontend/                 # React.js SPA (Vite template)
    ├── src/
    │   ├── assets/           # Static media assets
    │   ├── components/       # Reusable layout UI components
    │   ├── context/          # React State contexts (Auth, Task, Theme)
    │   ├── hooks/            # Custom hooks
    │   ├── pages/            # View pages (Dashboard, Login, Signup)
    │   ├── services/         # Axios API interceptor configurations
    │   ├── utils/            # Date helper formatters
    │   ├── App.jsx           # App layout and routes
    │   └── index.css         # Design system tokens and global CSS
    └── .env.example          # Frontend API URL environment template
```

---

## Installation & Setup

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- [MongoDB](https://www.mongodb.com/) (either running locally or a MongoDB Atlas URI)

### 1. Clone or Open the Project
Open the project directory:
```bash
cd mern-task-tracker
```

### 2. Install All Dependencies
We have configured a root-level workspace installer to compile root, backend, and frontend dependencies in one command:
```bash
npm run install-all
```

### 3. Environment Variables Configuration

#### Backend Setup:
1. Navigate to the `backend` folder.
2. Duplicate `.env.example` to `.env`:
   ```bash
   cp backend/.env.example backend/.env
   ```
3. Update `.env` with your variables:
   - `PORT`: Server port (default `5000`)
   - `MONGODB_URI`: Your MongoDB connection string
   - `JWT_SECRET`: A secure random secret key (e.g. secret password)
   - `NODE_ENV`: Set to `development` or `production`

#### Frontend Setup:
1. Navigate to the `frontend` folder.
2. Duplicate `.env.example` to `.env`:
   ```bash
   cp frontend/.env.example frontend/.env
   ```
3. Verify `VITE_API_URL` is pointing to the backend (e.g., `http://localhost:5000/api`).

### 4. Running the Development Server
From the root directory, start both the backend server and frontend client concurrently:
```bash
npm run dev
```

The app will start at:
- Frontend: `http://localhost:5173` (Vite)
- Backend: `http://localhost:5000` (Express API)

---

## REST API Documentation

All API endpoints reside under `/api`. Except for Login and Register, all requests require a JWT Token sent in the headers:
`Authorization: Bearer <your_jwt_token>`

### 1. Authentication Router (`/api/auth`)

#### Register User
- **URL**: `/api/auth/register`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "securepassword123"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "_id": "60d0fe2c5643f21184a2ab12",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```

#### Login User
- **URL**: `/api/auth/login`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "email": "jane@example.com",
    "password": "securepassword123"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "_id": "60d0fe2c5643f21184a2ab12",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```

#### Get Current Profile
- **URL**: `/api/auth/me`
- **Method**: `GET`
- **Response (200 OK)**:
  ```json
  {
    "_id": "60d0fe2c5643f21184a2ab12",
    "name": "Jane Doe",
    "email": "jane@example.com"
  }
  ```

---

### 2. Task Router (`/api/tasks`)

#### Fetch All Tasks
- **URL**: `/api/tasks`
- **Method**: `GET`
- **Query Parameters**:
  - `status`: `'All' | 'Pending' | 'In Progress' | 'Completed'`
  - `priority`: `'All' | 'Low' | 'Medium' | 'High'`
  - `search`: Filter task title (case-insensitive substring match)
  - `sortBy`: `'createdAt' | 'dueDate' | 'priority'`
  - `sortOrder`: `'asc' | 'desc'`
- **Response (200 OK)**:
  ```json
  [
    {
      "_id": "60d0fe735643f21184a2ab15",
      "user": "60d0fe2c5643f21184a2ab12",
      "title": "Build UI mockup",
      "description": "Create layouts inspired by Linear design system",
      "status": "In Progress",
      "priority": "High",
      "dueDate": "2026-07-15T00:00:00.000Z",
      "createdAt": "2026-07-01T11:00:00.000Z",
      "updatedAt": "2026-07-01T11:05:00.000Z"
    }
  ]
  ```

#### Create New Task
- **URL**: `/api/tasks`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "title": "Create Landing page",
    "description": "Write HTML and modern styling structures",
    "status": "Pending",
    "priority": "Medium",
    "dueDate": "2026-07-10"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "_id": "60d0fe895643f21184a2ab18",
    "user": "60d0fe2c5643f21184a2ab12",
    "title": "Create Landing page",
    "description": "Write HTML and modern styling structures",
    "status": "Pending",
    "priority": "Medium",
    "dueDate": "2026-07-10T00:00:00.000Z",
    "createdAt": "2026-07-01T12:00:00.000Z"
  }
  ```

#### Update Existing Task
- **URL**: `/api/tasks/:id`
- **Method**: `PUT`
- **Body** (Pass only fields requiring modifications):
  ```json
  {
    "status": "Completed"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "_id": "60d0fe895643f21184a2ab18",
    "status": "Completed",
    "title": "Create Landing page",
    "description": "Write HTML and modern styling structures",
    "priority": "Medium",
    "dueDate": "2026-07-10T00:00:00.000Z"
  }
  ```

#### Delete Task
- **URL**: `/api/tasks/:id`
- **Method**: `DELETE`
- **Response (200 OK)**:
  ```json
  {
    "message": "Task removed successfully"
  }
  ```
