# StackTrack — Supplement Habit Tracker

A minimal web app to track daily supplement stacks. Built with Next.js, Prisma, and SQLite.

## Features

- Email + password authentication (JWT)
- Create and manage supplement stacks
- Add supplements with dose, unit, and frequency
- Daily intake tracking with checkboxes per time slot
- Completion percentage and streak counter
- Weekly stats with a bar chart view
- Reminder settings (backend structure + UI prepared)

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set environment variables

Create a `.env` file in the project root (one is already included):

```
DATABASE_URL="file:./dev.db"
JWT_SECRET="change-me-to-a-random-secret-in-production"
```

### 3. Set up the database

```bash
npx prisma db push
```

### 4. (Optional) Seed demo data

```bash
node prisma/seed.js
```

This creates a demo user: **demo@example.com** / **test1234**, with two stacks and sample supplements.

### 5. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tech Stack

| Layer     | Technology          |
| --------- | ------------------- |
| Frontend  | Next.js (App Router), React, Tailwind CSS |
| Backend   | Next.js API Routes  |
| Database  | SQLite via Prisma   |
| Auth      | JWT + bcryptjs      |

## Project Structure

```
src/
  app/
    api/          → API routes (auth, stacks, supplements, intake, reminders)
    dashboard/    → Dashboard page
    stack/[id]/   → Stack detail, tracking, stats pages
  components/     → Shared UI components
  context/        → Auth context provider
  lib/            → Prisma client, auth helpers, API fetch utility
prisma/
  schema.prisma   → Database schema
  seed.js         → Seed script
```
