# LearnHub LMS: Learning Management System

> **Quickest path:** follow **[DEPLOY.md](DEPLOY.md)**. It sets the app up on your laptop with a Neon database and deploys it to Vercel.

Group 1 · Hard-level Next.js project.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend and backend | **Next.js 15** (App Router), **React 19**, **TypeScript** |
| Styling | **Tailwind CSS v4**: responsive dashboards and reusable UI components |
| Database | **PostgreSQL**: users, courses, enrolments, quizzes, assignments |
| ORM | **Prisma**: database models and queries |
| Authentication | **Auth.js** (NextAuth v5): login, registration, JWT sessions, role-based access |
| Validation | **Zod**: the same schemas run in the browser and on the server |
| Deployment | **Vercel** (+ Neon Postgres, Vercel Blob for uploads) |

## Features

| Student | Instructor |
|---|---|
| Register / log in (JWT session) | Register / log in as instructor |
| Dashboard with stats and progress bars | Dashboard with courses, students, ungraded submissions |
| Browse courses and enrol | Create courses |
| Watch video lectures, download notes | Add video lectures and upload notes (PDF etc.) |
| Upload assignment files before the due date | Create assignments with due dates |
| Take quizzes (marked on the server) | Build MCQ quizzes (4 options each) |
| Get a printable certificate at 100% | See every submission and give a grade out of 100 |

**Course completion rule:** submit every assignment and score at least 50% in every quiz. The certificate unlocks at 100%.

---

## 1. Prerequisites

1. **Node.js 20 or newer**: check with `node -v`.
2. **PostgreSQL**. Pick one:
   - **Local:** install PostgreSQL (pgAdmin comes with it) and remember the `postgres` password.
   - **Cloud (free, and needed for Vercel later):** create a project on [neon.tech](https://neon.tech) and copy its connection string.
3. VS Code (recommended extensions: Prisma, Tailwind CSS IntelliSense) + Git.

---

## 2. Project creation

### Option A: use this code (recommended)
```bash
cd lms-app
npm install          # also runs "prisma generate"
```

### Option B: create it from scratch yourself
```bash
npx create-next-app@15 lms-app --ts --tailwind --app --src-dir --no-eslint --import-alias "@/*" --use-npm
cd lms-app
npm install next-auth@beta @prisma/client bcryptjs zod @vercel/blob
npm install -D prisma tsx @types/bcryptjs
npx prisma init      # creates prisma/schema.prisma and .env
```
Then create every file in the folder structure below with the code from this project, and copy the `scripts` and `prisma` sections of `package.json` from this project.

---

## 3. Environment variables

Copy the example file:
```bash
cp .env.example .env        # Windows: copy .env.example .env
```
Edit `.env`:
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/lms?schema=public"
AUTH_SECRET="paste-output-of-npx-auth-secret"
BLOB_READ_WRITE_TOKEN=""
```
- Create the database first: in pgAdmin, right-click Databases → Create → name it `lms`. Or run `createdb -U postgres lms`.
- Generate `AUTH_SECRET` with `npx auth secret`, or use any long random string. It signs and encrypts the JWT.
- `BLOB_READ_WRITE_TOKEN` stays empty locally. Files are saved to `./uploads`.

---

## 4. Create tables and add demo data

```bash
npm run db:push                       # creates all tables from prisma/schema.prisma
npm run db:seed                       # demo data (safe to repeat)
npm run db:studio                     # (optional) view and edit the DB in the browser
```

Demo logins (password `password123` for both):

| Role | Email |
|---|---|
| Instructor | `instructor@lms.com` |
| Student | `student@lms.com` |

---

## 5. Run

```bash
npm run dev          # development, http://localhost:3000
npm run typecheck    # TypeScript check (tsc --noEmit)
npm run build && npm start   # production build, run locally
```

### Demo walkthrough (for the presentation)
1. Log in as **instructor**. The dashboard shows stat cards and your courses. Open a course and click **Manage**. Add a lecture (paste a YouTube link and attach a PDF), an assignment and a quiz.
2. Log out and log in as **student**. Go to **Courses**, open the course and click **Enrol now**. Watch the lecture, upload an assignment and take the quiz.
3. Progress reaches **100%**. Click **Get certificate**, then **Download / Print PDF**.
4. Log back in as the instructor. **Manage** shows the submission in a table; enter a grade.
5. Show **route protection**: log out and open `/dashboard`, which redirects to `/login`. As a student, open `/instructor/courses/new`, which redirects to `/dashboard`.
6. Show **responsive design**: open DevTools (F12) and switch to a phone size. The grids collapse to one column.

---

## 6. Folder structure

```
lms-app/
├── prisma/
│   ├── schema.prisma            # Database models (User, Course, Lecture, Assignment, Quiz ...)
│   └── seed.ts                  # Demo data (run by "prisma db seed" via tsx)
├── src/
│   ├── auth.ts                  # Auth.js setup: Credentials provider + bcrypt check
│   ├── middleware.ts            # Route protection & role-based redirects
│   ├── types/
│   │   └── next-auth.d.ts       # Adds id + role to the Session and JWT types
│   ├── lib/                     # Shared helpers
│   │   ├── auth.config.ts       #   JWT session strategy + jwt/session callbacks (edge-safe)
│   │   ├── prisma.ts            #   Single PrismaClient instance
│   │   ├── validators.ts        #   Zod schemas + inferred TS types (used by forms AND API routes)
│   │   ├── api.ts               #   ApiError, withErrorHandling(), requireUser(role)
│   │   ├── session.ts           #   getCurrentUser() for server pages
│   │   ├── logger.ts            #   Console logging (JSON in production)
│   │   ├── client.ts            #   Browser fetch + upload helpers, ClientError
│   │   ├── page.ts              #   404 helper for pages
│   │   └── video.ts             #   YouTube link -> embed URL
│   ├── services/                # MODEL / SERVICE layer: business logic + Prisma queries
│   │   ├── user.service.ts
│   │   ├── course.service.ts         # courses, enrolment, lectures, progress, dashboards
│   │   ├── assignment.service.ts     # submit + grade
│   │   ├── quiz.service.ts           # create quiz, server-side marking
│   │   ├── certificate.service.ts
│   │   ├── upload.service.ts         # local disk or Vercel Blob
│   │   └── books.service.ts          # EXTERNAL REST API (Open Library)
│   ├── components/              # VIEW layer
│   │   ├── ui/                  #   Tailwind UI kit: Button, Card, Field, ProgressBar, StatCard
│   │   ├── Navbar.tsx, Toast.tsx (React Context)
│   │   └── *Form.tsx, QuizTaker.tsx, SubmitAssignment.tsx, GradeForm.tsx ...
│   └── app/                     # Routes (App Router)
│       ├── layout.tsx, page.tsx, globals.css   # globals.css = Tailwind import + brand colours
│       ├── error.tsx, not-found.tsx, loading.tsx
│       ├── login/  register/  dashboard/
│       ├── courses/                       # catalogue
│       │   └── [id]/                      # course page (lectures, assignments, quizzes)
│       │       ├── manage/                # instructor management page
│       │       └── quizzes/[quizId]/      # take a quiz
│       ├── instructor/courses/new/        # create course
│       ├── certificates/[id]/             # printable certificate (public)
│       └── api/                           # CONTROLLER layer: REST API route handlers (route.ts)
│           ├── auth/[...nextauth]/        # Auth.js endpoints
│           ├── register/  upload/  files/[name]/
│           ├── courses/ + [id]/ + [id]/{enroll,lectures,assignments,quizzes,certificate}/
│           ├── assignments/[id]/submit/
│           ├── submissions/[id]/
│           └── quizzes/[id]/attempt/
├── .env.example
├── next.config.ts
├── postcss.config.mjs           # Tailwind v4 PostCSS plugin
├── tsconfig.json                # "@/..." import alias -> src/
└── package.json
```

**Request flow (MVC / service structure):**
`Client form` → validates with Zod → `fetch("/api/...")` → **route handler** (controller): `requireUser()` → `schema.parse()` → **service** (business rules) → **Prisma** → PostgreSQL → JSON response → `router.refresh()` re-renders the server components.

**Tailwind approach:** pages use Tailwind utility classes directly (`grid gap-4 sm:grid-cols-2 lg:grid-cols-3` and so on). Repeated pieces live in `components/ui/`. Brand colours are defined once in `globals.css` with `@theme`, so `bg-brand` and `text-brand` work everywhere.

---

## 7. REST API reference

| Method | Endpoint | Who | Body |
|---|---|---|---|
| POST | `/api/register` | public | `{ name, email, password, role }` |
| POST | `/api/auth/callback/credentials` | public | handled by Auth.js `signIn()` |
| GET | `/api/courses` | logged in | – |
| POST | `/api/courses` | instructor | `{ title, description }` |
| GET | `/api/courses/:id` | logged in | – |
| POST | `/api/courses/:id/enroll` | student | – |
| POST | `/api/courses/:id/lectures` | owner | `{ title, videoUrl, fileUrl? }` |
| POST | `/api/courses/:id/assignments` | owner | `{ title, description, dueDate }` |
| POST | `/api/courses/:id/quizzes` | owner | `{ title, questions:[{ text, options[4], correctIndex }] }` |
| POST | `/api/courses/:id/certificate` | student | – |
| POST | `/api/assignments/:id/submit` | student | `{ fileUrl }` |
| PATCH | `/api/submissions/:id` | owner | `{ grade }` (0–100) |
| POST | `/api/quizzes/:id/attempt` | student | `{ answers: [0-3, ...] }` |
| POST | `/api/upload` | logged in | multipart `file` (≤ 5 MB) |
| GET | `/api/files/:name` | logged in | – |

Error responses are always JSON: `400` validation (`{ error, fields }`), `401` not logged in, `403` wrong role or not the owner, `404` not found, `409` duplicate, `500` unexpected (logged on the server).

## 8. Syllabus mapping (useful for the viva)

| Syllabus topic | Where it is in the code |
|---|---|
| API routes & server-side functions | `src/app/api/**/route.ts`; pages fetch data on the server straight from services (e.g. `dashboard/page.tsx`) |
| Middleware basics, route protection & redirects | `src/middleware.ts` (login redirect with `callbackUrl`, instructor-only paths, logged-in users kept away from `/login`) |
| Form handling & validation | `components/*Form.tsx` + `lib/validators.ts` (same Zod schema on client and server); `fieldErrors()` shows errors under each input |
| Basic state sharing | `components/Toast.tsx` (React Context used by every form); session shared via `auth()` |
| Calling external REST APIs | `services/books.service.ts` (Open Library, with caching `revalidate: 3600`, 5 s timeout and a fallback) |
| Error handling | `lib/api.ts` (`ApiError`, `withErrorHandling`), `app/error.tsx`, `app/not-found.tsx`, `lib/page.ts` |
| Auth.js / NextAuth authentication | `src/auth.ts` (Credentials provider, bcrypt), `api/auth/[...nextauth]` |
| JWT authentication & session management | `lib/auth.config.ts`: `session: { strategy: "jwt", maxAge }`, `jwt()` puts id + role into the token, `session()` exposes them; `types/next-auth.d.ts` types them; logout in `Navbar.tsx` |
| MVC / service structure | routes = controllers, `services/` = model/business logic, `components/` + pages = views |
| API validation | `schema.parse(await req.json())` in every route; ZodError becomes a 400 |
| PostgreSQL + Prisma ORM | `prisma/schema.prisma`, `lib/prisma.ts`, relations, `@@unique`, nested `create`, `upsert`, `_count` |
| TypeScript | strict mode; Zod `z.infer` types, Prisma's generated types, typed route params (`Promise<{ id: string }>`) |
| Tailwind CSS / responsive UI | `components/ui/*`, responsive grids (`sm:` / `md:` / `lg:`), `print:hidden` for the certificate |
| Performance optimisation | `Promise.all` parallel queries, `select` only needed fields, cached external API, single Prisma instance, server components ship less JS |
| Deployment to Vercel, production config | section 9 below; `build` script runs `prisma generate`; Vercel Blob for uploads |
| Monitoring, console logging, production errors | `lib/logger.ts` (JSON logs in production, visible in Vercel → Logs); users never see stack traces |

---

## 9. Deploy to Vercel

Follow **[DEPLOY.md](DEPLOY.md)**: one step-by-step guide from unzipping the project to a live Vercel URL (Neon PostgreSQL + Vercel Blob).

---

## 10. Troubleshooting

| Problem | Fix |
|---|---|
| `Can't reach database server` | Is PostgreSQL running? Is the password or port in `DATABASE_URL` right? Does the `lms` database exist? |
| `@prisma/client did not initialize yet` | Run `npx prisma generate` |
| `MissingSecret` / `UntrustedHost` | Set `AUTH_SECRET` in `.env` and restart the dev server (`trustHost: true` is already set) |
| Login always says invalid | Run `npm run db:seed`, or register first; passwords are case-sensitive |
| Red TypeScript errors after editing | Run `npm run typecheck`; restart the TS server in VS Code (Ctrl+Shift+P → "TypeScript: Restart TS Server") after `prisma generate` |
| Tailwind classes not applying | Check `postcss.config.mjs` exists and `globals.css` starts with `@import "tailwindcss";`, then restart `npm run dev` |
| Changed `schema.prisma` | `npx prisma migrate dev --name <change>` |
| Uploads fail on Vercel | Connect a Blob store (step 9.6) and redeploy |
| "Suggested reading" says unavailable | Open Library is down or unreachable; the page still works (that's the fallback) |

---

## 11. Suggested work split (5 members)

| Member | Module |
|---|---|
| 1 | Auth: register/login, `auth.ts`, `middleware.ts`, JWT/session callbacks |
| 2 | Database: Prisma schema, migrations, seed, services for courses and enrolment |
| 3 | Lectures + file uploads (upload service, Blob, files route) |
| 4 | Assignments (submit, grade) + quizzes (builder, server-side marking) |
| 5 | Dashboards/progress, certificate, external API, Tailwind UI kit, Vercel deployment |
