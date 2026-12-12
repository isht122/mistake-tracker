# Mistake Tracker

A web app for students to write down their mistakes subject by subject and review them again later, in repeat cycles. It is made for school students, college students, and job or competition aspirants.

Built by Nutan Singh.

Live app: https://mistake-tracker-gold.vercel.app

## The idea

1. A student writes a mistake in a few seconds.
2. The student chooses a review plan, for example "every 3 days for 1 month".
3. The app shows what is due today.
4. The student reviews each mistake and marks it "Got it" or "Still confused".
5. When a mistake has been reviewed through its whole plan, it is marked completed.

## Features

**Accounts**
- Sign up and log in with email and password
- Log out, and stay logged in after a refresh
- Forgot password with a reset link sent by email
- Delete account (the student types DELETE to confirm)
- Every student sees only their own data

**Subjects**
- First-time welcome screen with starter subject sets: School, College, Job / Competition, or Start empty
- Students create, rename, recolour and delete their own subjects
- "Change starting set" lets a student add a new set to their subjects or replace them
- Subjects page with a grid of subjects and a list of each subject's mistakes, with search and filters

**Mistakes**
- Very quick Add Mistake form (subject, what went wrong, correct answer, reason)
- Attach one photo to a mistake, saved privately
- Edit or delete a single mistake
- Review plan: choose a duration (days or months) and how often to repeat
- Mark a mistake as done early, even on the same day it is learned, and it moves to Completed

**Review**
- Home screen with "To review" list, overdue and due-today counts, and a "By subject" panel
- Flashcard style review with "Show answer", "Got it" and "Still confused"
- "Got it" brings the mistake back after the chosen gap, and "Still confused" brings it back tomorrow

**Progress**
- Progress page with summary cards, mistakes by subject, reasons, and mistakes added per week

**Design**
- Light and dark mode, with a quick toggle button and a System / Light / Dark choice
- Fully responsive: side menu on laptops, icon menu on tablets, bottom bar on phones

## Built with

- Next.js (App Router) and TypeScript
- Tailwind CSS
- Framer Motion and lucide-react
- Supabase (database, login and photo storage)
- Vercel (hosting)

## Run it on your computer

1. Install the packages:

   ```
   npm install
   ```

2. Create a file called `.env.local` in the main folder and add your own Supabase values:

   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```

   Never put a secret or service_role key in this file or share it with anyone.

3. Start the app:

   ```
   npm run dev
   ```

4. Open http://localhost:3000 in your browser.

## Folders

- `app/` the pages (Home, Add Mistake, Review, Subjects, Progress)
- `components/` the reusable screen parts
- `data/` starter subject sets
- `lib/` shared data, date helpers and types

## Status

The app is live and working, with login, saved data and photos.