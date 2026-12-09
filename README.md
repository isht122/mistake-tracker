# Mistake Tracker

A web app for students to write down their mistakes subject by subject and review them again later, in repeat cycles. It is made for school students, college students, and job or competition aspirants.

Built by Nutan Singh.

## The idea

1. A student writes a mistake in a few seconds.
2. The student chooses a review plan, for example "every 3 days for 1 month".
3. The app shows what is due today.
4. The student reviews each mistake and marks it "Got it" or "Still confused".
5. When a mistake has been reviewed through its whole plan, it is marked completed.

## Features working now

- First-time welcome screen with starter subject sets: School, College, Job / Competition, or Start empty
- Students create, rename, recolour and delete their own subjects
- Very quick Add Mistake form (subject, what went wrong, optional photo preview and extra details)
- Review plan: choose a duration (days or months) and how often to repeat
- Home screen with "To review" list, overdue and due-today counts, and a "By subject" panel
- Review screen with flashcard style, "Show answer", "Got it" and "Still confused"
- Fully responsive: side menu on laptops, icon menu on tablets, bottom bar on phones

## Coming soon

- Email and password login
- Saving data in a database (right now, data resets when the page is refreshed)
- Photo saving
- Subjects page and Progress page
- Editing and deleting single mistakes

## Built with

- Next.js (App Router) and TypeScript
- Tailwind CSS
- Framer Motion and lucide-react
- Supabase (database and login, being connected)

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

- `app/` the pages (Home, Add Mistake, Review)
- `components/` the reusable screen parts
- `data/` starter subject sets and sample mistakes
- `lib/` shared data, date helpers and types

## Status

Frontend is complete. The database tables are created in Supabase, and login and data saving are being connected step by step.