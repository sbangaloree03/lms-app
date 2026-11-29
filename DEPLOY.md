# From zero to live on Vercel: step by step

Follow the parts in order. Don't skip ahead.
Your database is **Neon** for everything (laptop and Vercel), so you do **not** need PostgreSQL installed on your laptop.

```
What you'll have at the end

  Your laptop (C:\Projects\lms-app)  ──git push──►  GitHub repo  ──auto deploy──►  Vercel website
          │                                                                            │
          └──────────── both talk to the same Neon PostgreSQL database ────────────────┘
```

---

## Part 0: Accounts (one time)

| Account | Why | Sign up |
|---|---|---|
| **GitHub** | Stores your code | github.com |
| **Vercel** | Hosts the website. Choose **"Continue with GitHub"** | vercel.com |
| **Neon** | PostgreSQL database (you already have this) | neon.tech |

Installed on your laptop: **Node.js 20+** (`node -v`), **Git** (`git --version`), **VS Code**.

---

## Part 1: Put the project on your laptop

1. Create a folder: `C:\Projects`
2. Unzip `lms-app.zip` into it. You should now have **`C:\Projects\lms-app`**, containing `package.json`, `prisma\`, `src\`.
   - If you got `C:\Projects\lms-app\lms-app\...`, move the inner folder up one level.
3. Open VS Code → **File → Open Folder** → choose `C:\Projects\lms-app`.
4. Open the terminal: **Terminal → New Terminal**. The prompt must end in `\lms-app>`:
   ```
   PS C:\Projects\lms-app>
   ```
   **Every command in this guide is typed here, in this folder.**

---

## Part 2: Get your Neon connection strings

1. Go to neon.tech → your project → **Connect**. This is the "Connect to your branch" window.
2. **Reset password first**, because the old one has been shown in screenshots. Click **Reset password** and confirm.
3. Copy **two** strings into Notepad:
   - **DIRECT**: switch **Connection pooling OFF** → copy. The host has **no** `-pooler`.
   - **POOLED**: switch **Connection pooling ON** → copy. The host **has** `-pooler`.
4. In **both**, delete `&channel_binding=require` from the end, so each one ends in `?sslmode=require`.

Which one goes where:

| | Laptop `.env` | Vercel |
|---|---|---|
| `DATABASE_URL` | **DIRECT** | **POOLED** |

---

## Part 3: Create `.env` on your laptop

In the VS Code terminal (in `C:\Projects\lms-app`):
```powershell
copy .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```
The second command prints a random string. **Copy it.**

Open the new **`.env`** file (left sidebar in VS Code, at the top level next to `package.json`) and fill it in:
```env
DATABASE_URL="<DIRECT string from Part 2>"
AUTH_SECRET="<the random string you just printed>"
BLOB_READ_WRITE_TOKEN=""
```
Save the file (Ctrl+S). `.env` is never uploaded to GitHub; `.gitignore` blocks it.

---

## Part 4: Install, create the tables, add demo data

```powershell
npm install
npm run db:push
npm run db:seed
```
- `npm install` downloads the libraries (takes a few minutes).
- `db:push` creates all the tables in Neon from `prisma/schema.prisma`. It should say *"Your database is now in sync with your Prisma schema"*.
- `db:seed` adds the demo users and a sample course and prints *"Seed complete"*.

Check (optional): Neon dashboard → **Tables** shows User, Course, Lecture and the rest.

---

## Part 5: Run it on your laptop

```powershell
npm run dev
```
Open **http://localhost:3000** and log in:

| Role | Email | Password |
|---|---|---|
| Instructor | instructor@lms.com | password123 |
| Student | student@lms.com | password123 |

If it works, stop the server with **Ctrl+C**, then build once the way Vercel will:
```powershell
npm run build
```
It must end without errors. If it fails here, it will fail on Vercel too.

---

## Part 6: Put the code on GitHub

1. github.com → **+** (top right) → **New repository**
   - Name: `lms-app`
   - **Do not** tick "Add a README" or a .gitignore (the repo must be empty)
   - **Create repository**
2. Back in the VS Code terminal (still in `C:\Projects\lms-app`):
   ```powershell
   git init
   git add .
   git status
   ```
   Check the list: you must **not** see `.env` or `node_modules`. You **should** see `package.json`, `src/`, `prisma/`.
3. Then:
   ```powershell
   git commit -m "LearnHub LMS"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/lms-app.git
   git push -u origin main
   ```
   (Copy the exact URL from the GitHub page you just created.) If Git asks you to log in, use the browser sign-in window.
4. Refresh the GitHub page: your files are there.

> If you get *"Author identity unknown"*, run these, then repeat the commit:
> `git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"`

---

## Part 7: Deploy on Vercel

1. vercel.com → **Add New… → Project**.
2. Find **lms-app** in the list → **Import**.
3. On the "Configure Project" screen:
   - **Framework Preset:** Next.js (automatic)
   - **Root Directory:** `./` (leave as is)
   - **Build command:** leave the default. It runs `npm run build` from `package.json`.
   - Open **Environment Variables** and add **two**:

     | Key | Value |
     |---|---|
     | `DATABASE_URL` | **POOLED** string from Part 2 |
     | `AUTH_SECRET` | the **same** random string as in your `.env` |

4. Click **Deploy** and wait 1–3 minutes. You get a link like `https://lms-app-xxxx.vercel.app`.

---

## Part 8: Turn on file uploads (Vercel Blob)

Vercel can't save files on its own disk, so uploads go to Blob storage.

1. In your Vercel project → **Storage** tab → **Create Database** → choose **Blob** → **Continue** → **Create**.
2. When it asks to connect it to a project, pick **lms-app**, tick **all environments**, and click **Connect**. This adds `BLOB_READ_WRITE_TOKEN` for you.
3. **Deployments** tab → the top deployment → **⋯** → **Redeploy**. New variables only apply after a redeploy.

---

## Part 9: Test the live site

Open your `.vercel.app` link:
1. Log in as **instructor@lms.com** → Dashboard → **Manage** → add a lecture with a PDF (tests Blob uploads).
2. Log out → log in as **student@lms.com** → Courses → enrol → submit the assignment → take the quiz → **Get certificate**.
3. Log out → open `/dashboard` → you're sent to `/login` (route protection works).

Done.

---

## Making changes later

Edit the code on your laptop, then:
```powershell
git add .
git commit -m "what you changed"
git push
```
Vercel redeploys automatically within a minute.

If you changed **`prisma/schema.prisma`**, also run `npm run db:push` on your laptop (it updates the Neon tables).

---

## If something goes wrong

| Problem | Fix |
|---|---|
| `npm run db:push` says "Can't reach database server" | Wrong `DATABASE_URL` in `.env`. Use the **DIRECT** string, ending in `?sslmode=require`. Neon may be waking up, so run it again. |
| "password authentication failed" | You reset the password after copying. Copy both strings again. |
| Vercel build fails | Vercel → Deployments → click the failed one → read the red lines in **Build Logs**. Usually `DATABASE_URL` is missing, or there's a TypeScript error (run `npm run build` locally first). |
| Live site: login does nothing / "Configuration" error | `AUTH_SECRET` missing in Vercel → add it → Redeploy. |
| Live site: "table does not exist" | You skipped Part 4 → run `npm run db:push` on your laptop. |
| Live site: upload fails | Blob not connected, or no redeploy after connecting (Part 8). |
| Live site: any other error | Vercel → project → **Logs** tab: errors from `logger.ts` appear there. |
| Changed an env variable in Vercel but nothing happened | Variables only apply after **Redeploy**. |
