
# FlowBoard - Mini Workflow Engine

A full-stack task management application built with **Next.js, TypeScript, Prisma, and SQLite**. FlowBoard helps users create, manage, track, and organize tasks through a simple workflow system with activity history.

## Features

- **Task Management:** Create, view, update, and delete tasks.
- **Workflow Management:** Move tasks through predefined statuses.
- **Priority Management:** Assign Low, Medium, or High priority.
- **Search and Filtering:** Search tasks and filter by status and priority.
- **Pagination:** Browse tasks across multiple pages.
- **Activity History:** Track task creation, updates, status changes, and other activities.
- **Dashboard:** View task statistics, priority distribution, and recently created tasks.
- **Task Details:** View individual task information and its activity history.
- **Persistent Storage:** Store task data using SQLite and Prisma ORM.
- **Responsive UI:** Access the application across different screen sizes.

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | React framework and application routing |
| React 19 | User interface |
| TypeScript | Type safety |
| Tailwind CSS 4 | Styling |
| Prisma ORM 6 | Database access and management |
| SQLite | Database |
| Zod 4 | Input validation |

## Workflow

Tasks follow a predefined workflow:

```text
Todo → In Progress → Done
```

Allowed transitions:

| Current Status | Next Status |
|---|---|
| Todo | In Progress |
| In Progress | Done |
| Done | No further transition |

Invalid status transitions are rejected by the application.

## Project Structure

```text
mini-workflow-engine/
│
├── prisma/
│   ├── migrations/
│   └── schema.prisma
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── tasks/
│   │   │       ├── route.ts
│   │   │       └── [id]/
│   │   │           ├── route.ts
│   │   │           └── activities/
│   │   │               └── route.ts
│   │   │
│   │   ├── tasks/
│   │   │   ├── page.tsx
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   │
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── layout/
│   │   ├── tasks/
│   │   └── ui/
│   │
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── validation.ts
│   │   └── workflow.ts
│   │
│   ├── services/
│   │   └── task.service.ts
│   │
│   ├── types/
│   │   └── task.ts
│   │
│   └── generated/
│       └── prisma/
│
├── prisma.config.ts
├── .env
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd mini-workflow-engine
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL="file:./dev.db"
```

Use a database path appropriate for your local setup. The project uses SQLite.

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Run Database Migrations

```bash
npx prisma migrate deploy
```

For a fresh local development database without existing migrations, use:

```bash
npx prisma migrate dev --name init
```

### 6. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Retrieve tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Retrieve a task |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/tasks/:id/activities` | Retrieve task activity history |

### Task Filtering

The task listing endpoint supports filtering and pagination.

Example:

```http
GET /api/tasks?status=Todo&priority=High&page=1&limit=10
```

Search example:

```http
GET /api/tasks?search=bug
```

## Database Models

### Task

Stores task information:

- ID
- Title
- Description
- Priority
- Status
- Created date
- Updated date

### TaskActivity

Stores task activity information:

- ID
- Task ID
- Action
- Old value
- New value
- Created date

Activity history is retained even after a task is deleted.

## Production Build

To check TypeScript:

```bash
npx tsc --noEmit
```

To create an optimized production build:

```bash
npm run build
```

To run the production application:

```bash
npm run start
```

## Future Improvements

- User authentication and authorization
- Team-based task management
- Due dates and reminders
- Drag-and-drop task management
- Dashboard analytics and reporting
- Deployment with a production database

## Author

**Rithish Kurapati**

- GitHub: [@rithish72](https://github.com/rithish72)
