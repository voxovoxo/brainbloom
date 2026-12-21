# Brain Bloom 🌷

**A little pink corner of the internet where all your random thoughts live until you turn them into something real.**

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

## Supabase Setup

Brain Bloom uses Supabase for data persistence. Without it, the app falls back to localStorage.

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com) and create a free project.

### 2. Run the database setup

Open the **SQL Editor** in your Supabase dashboard and run the contents of `supabase-setup.sql`.

### 3. Configure environment variables

Copy `.env.example` to `.env` and fill in your credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

You can find these in **Settings > API** in your Supabase dashboard.

### 4. Enable Auth (optional)

If you want user authentication, enable Email auth in **Authentication > Providers**.

### 5. Owner login (single user)

The app is locked behind a login for one user (`voxo`). Run `supabase-login-setup.sql` once in the SQL Editor:
it creates the account (password stored only as a bcrypt hash) and moves all existing ideas/history onto it.
Then in **Authentication > Providers** (or **Sign In / Providers**) turn **off** Anonymous sign-ins and "Allow new users to sign up".

### 6. Manifesting Journal

Run `supabase-journal-setup.sql` once in the SQL Editor. It creates the `journal_entries` table the
journal autosaves into. Switch between Ideas and Journal with the pill in the top-left corner
(bottom of the screen on phones).

> **Note:** The app works without Supabase using localStorage, but data won't persist across browsers or devices.

## Features

- 🌸 Whimsical pink gingham scrapbook aesthetic
- ✨ Capture ideas in seconds
- 🎨 Drag and reposition notes on a canvas
- 🏷 Categorize and prioritize ideas
- 📊 Track idea status (Inbox → Exploring → In Progress → Done)
- 📦 Archive completed and parked ideas
- 🎲 Random idea resurfacing
- 🔍 Search and filter
- 📝 Full idea history timeline
- 💾 Persistent storage with Supabase

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Supabase (database + auth)
