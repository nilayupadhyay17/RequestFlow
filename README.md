# RequestFlow

Property maintenance platform for **Residents**, **Technicians**, and **Admins** — submit requests, assign work, track status, message stakeholders, and review operations with charts and AI summaries.

## Features

- **Role-based dashboards** — distinct flows per role after login
- **Issue workflow** — create → assign → in progress → resolved with resolution notes
- **In-app chat** — residents/technicians with admin; admin user picker
- **Admin console** — filters, assignment, stats, Recharts, Gemini maintenance summaries

## Screenshots

### Auth
![Resident registration](docs/screenshots/01-auth.png?v=2)

### Resident — new request
![Submit maintenance request](docs/screenshots/03-resident-new-request.png?v=2)

### Technician — assignment
![Technician assignment in progress](docs/screenshots/10-technician-assignment-in-progress.png?v=2)

### Admin — dashboard
![Admin dashboard](docs/screenshots/05-admin-dashboard.png?v=2)

### Admin — issue assignment
![Admin issues management](docs/screenshots/07-admin-issues-assigned.png?v=2)

## Stack

React 18 · TypeScript · Vite · Tailwind CSS · Supabase · Google Gemini · Recharts · Lucide

## Quick start

```bash
npm install
npm run dev
```

Create `.env` in the project root

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_API_KEY=your_google_gemini_api_key
```


## Architecture (high level)

```
App.tsx → AuthView | Layout + ResidentView | TechnicianView | AdminView
                
         services/db.ts (hybrid)
                ↓
    Supabase (live)  
```

## Supabase setup

Run the SQL from your Supabase SQL editor for `profiles`, `issues`, and `messages`

Example policies (adjust to your security model):

```sql
-- Storage policies (Supabase Dashboard → Storage → Policies)
-- Allow authenticated uploads to issue-photos
-- Allow public read if bucket is public
```


