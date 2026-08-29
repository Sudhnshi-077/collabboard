# CollabBoard

A Trello-style kanban board for managing tasks across boards, lists, and cards — built with a full custom stack (no drag-and-drop libraries hidden behind a framework, no low-code tools).

**Live app:** https://collabboard-phi.vercel.app
**Backend API:** https://collabboard-g1b1.onrender.com

## Features

- User authentication (JWT-based signup and login)
- Create, rename, and delete boards
- Custom, user-defined lists per board (not a fixed workflow — boards can be repurposed for any use case)
- Create, rename, and delete cards within lists
- Drag-and-drop cards within and between lists, with order persisted to the database
- Card detail view with:
  - Editable description
  - Checklist with progress tracking
  - Links section (supports Google Drive links instead of file uploads)
- Responsive, enterprise-style UI inspired by tools like Jira

## Tech stack

**Frontend:** React (Vite), React Router, Tailwind CSS, Axios, @hello-pangea/dnd
**Backend:** Node.js, Express, MongoDB (Mongoose), JWT, bcrypt
**Deployment:** Vercel (frontend), Render (backend), MongoDB Atlas (database)

## Running locally

### Backend

```bash
cd server
npm install
```

Create a `.env` file in `server/`:

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

```bash
npm run dev
```

### Frontend

```bash
cd client
npm install
```

Create a `.env` file in `client/`:

```
VITE_API_URL=http://localhost:5000
```

```bash
npm run dev
```

## Project structure

```
collabboard/
├── server/     # Express API, MongoDB models, routes
└── client/     # React frontend (Vite)
```

## What's next

Planned features: multi-user boards with admin/member roles, task assignment, and in-app/email notifications.
