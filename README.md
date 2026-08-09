# TaskFlow

**Plan. Organize. Achieve.**

TaskFlow is a simple, full-stack project management web application. It lets teams create projects, assign tasks, move work across a Kanban board, and discuss tasks with comments.

Built as a **CodeAlpha Full Stack Development internship** project.

---

## Description

TaskFlow is a lightweight alternative to tools like Trello or Asana. The focus is on **basic features that work perfectly** — not a giant platform.

Users can register, create projects, invite other registered users as members, create and assign tasks, change task status on a Kanban board, set priorities and due dates, and comment on tasks.

---

## Features

### Authentication
- Register (name, email, password, confirm password)
- Login / Logout
- Protected pages (dashboard, projects, project details)

### Projects
- Create a project (creator becomes owner)
- View all your projects with live task counts and progress bars
- Open a project
- Delete a project (owner only; cascades to tasks and comments)
- Add / remove members (owner only)

### Tasks
- Create tasks with title, description, priority, assignee and due date
- Assign tasks to any registered user
- Edit task details
- Delete tasks
- Change status (To Do / In Progress / Done)
- Set priority (Low / Medium / High)

### Kanban Board
- Three columns: **To Do**, **In Progress**, **Done**
- Task cards show title, description, priority, assignee, due date and comment count
- Overdue tasks are highlighted

### Comments
- View comments on a task
- Add comments
- Delete your own comments

### Dashboard
- Greeting header
- Stats: projects, tasks, in progress, completed
- Recent projects and recent tasks

### Extras
- Task search + priority and status filters
- Toast notifications for every action
- Confirmation dialogs for destructive actions
- Loading states and empty states everywhere
- Fully responsive layout (desktop / tablet / mobile)
- Simple user profile in the sidebar

---

## Tech Stack

| Layer      | Technology                          |
| ---------- | ----------------------------------- |
| Frontend   | React, Vite, React Router, Axios, Lucide React |
| Backend    | Node.js, Express                     |
| Database   | MongoDB, Mongoose                    |
| Auth       | JWT, bcryptjs                        |
| Language   | JavaScript                           |

---

## Project Structure

```
TaskFlow/
│
├── client/                     # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/         # UI components (modals, board, cards...)
│   │   ├── pages/              # Landing, Login, Register, Dashboard, Projects...
│   │   ├── services/           # API calls (auth, projects, tasks, comments)
│   │   ├── context/            # Auth + Toast providers
│   │   ├── hooks/              # useDebounce, useClickOutside
│   │   ├── utils/              # Date / formatting helpers
│   │   ├── App.jsx             # Routes
│   │   ├── main.jsx
│   │   └── index.css           # All styles
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                     # Node/Express backend
│   ├── config/                 # Database connection
│   ├── controllers/            # Route handlers
│   ├── middleware/             # Auth + error handling
│   ├── models/                 # User, Project, Task, Comment
│   ├── routes/                 # Express routes
│   ├── tests/                  # API integration tests
│   ├── utils/                  # JWT helpers
│   ├── app.js                  # Express app (exported for tests)
│   ├── server.js               # Server entry point
│   └── package.json
│
├── .env.example                # Environment variable template
├── .gitignore
└── README.md
```

---

## Installation

Prerequisites: **Node.js 18+** and **MongoDB** (local install or a cloud instance like MongoDB Atlas).

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/CodeAlpha_ProjectName.git
cd CodeAlpha_ProjectName

# 2. Install backend dependencies
cd server
npm install

# 3. Install frontend dependencies
cd ../client
npm install
```

---

## Environment Setup

Create a `.env` file in the `server` folder based on `.env.example`:

```bash
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

- `MONGO_URI` — your MongoDB connection string. For a local install, `mongodb://127.0.0.1:27017/taskflow` works.
- `JWT_SECRET` — use a long random string. Never commit a real secret.

The `.env` file is ignored by git and is never uploaded.

---

## Run Instructions

With MongoDB running:

```bash
# Terminal 1 — backend
cd server
npm run dev        # http://localhost:5000

# Terminal 2 — frontend
cd client
npm run dev        # http://localhost:5173
```

Open **http://localhost:5173** in your browser.

In development, Vite proxies `/api` requests to the backend on port 5000 (see `client/vite.config.js`), so no extra CORS configuration is needed.

---

## API Overview

Base URL: `http://localhost:5000/api`

### Auth
| Method | Endpoint              | Description            |
| ------ | --------------------- | ---------------------- |
| POST   | `/auth/register`      | Create an account      |
| POST   | `/auth/login`         | Log in, returns JWT    |
| GET    | `/auth/me`            | Get current user (auth)|

### Projects
| Method | Endpoint                   | Description                    |
| ------ | -------------------------- | ------------------------------ |
| GET    | `/projects`                | List user's projects with stats|
| POST   | `/projects`                | Create a project               |
| GET    | `/projects/:id`            | Project details + tasks + stats|
| DELETE | `/projects/:id`            | Delete a project (owner only)  |
| PUT    | `/projects/:id/members`    | Add a member (owner only)      |
| DELETE | `/projects/:id/members/:userId` | Remove a member (owner only) |
| GET    | `/projects/users`          | List all registered users      |

### Tasks
| Method | Endpoint                     | Description                    |
| ------ | ---------------------------- | ------------------------------ |
| GET    | `/projects/:projectId/tasks` | List tasks in a project        |
| POST   | `/projects/:projectId/tasks` | Create a task                  |
| PUT    | `/tasks/:id`                 | Update a task                  |
| DELETE | `/tasks/:id`                 | Delete a task                  |
| GET    | `/tasks/assigned/me`         | Tasks assigned to current user |
| GET    | `/dashboard`                 | Dashboard statistics           |

### Comments
| Method | Endpoint                      | Description              |
| ------ | ----------------------------- | ------------------------ |
| GET    | `/tasks/:taskId/comments`     | List comments on a task  |
| POST   | `/tasks/:taskId/comments`     | Add a comment            |
| DELETE | `/comments/:id`               | Delete a comment (author only) |

All endpoints except `/auth/register`, `/auth/login` and `/` require a `Bearer <token>` authorization header.

---

## Testing

The backend uses Node's built-in test runner (no extra test dependencies).

```bash
cd server
npm test
```

- **Basic tests** (always run): server health, 404 handling, form validation, protected-route guards, invalid tokens.
- **Full integration tests** (run when MongoDB is available): the complete user journey — register, duplicate email, login success/failure, project CRUD, member management, task CRUD, status/priority changes, comments, authorization rules and dashboard stats.

If MongoDB is not connected, the integration tests are skipped automatically and report `# MongoDB not available`.

---

## Screenshots

> Screenshots will be added here once the application is connected to a database and screenshots can be captured.

The app is designed to be clean and professional — white/light background, indigo primary color, rounded cards and soft shadows.

---

## Future Improvements

- Drag-and-drop task cards on the Kanban board
- Dark mode
- Simple real-time updates (e.g., polling or WebSockets for notifications)
- Task activity history / timestamps
- Email notifications
- Password reset

---

## Author

**Tharun** — Full Stack Developer
