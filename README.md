# 🥞 Pancake Tracker

A mobile-responsive web app to track your child's daily pancake allergen treatment (oral immunotherapy). Features visual progress tracking, kid-friendly sticker rewards, and reminders.

## Features

- ✅ **Daily Tracking** - Mark whether your child ate their pancake today
- 📊 **Dosage Management** - Track current amount (½, ⅝, ¾, ⅞, 1 pancake)
- 📅 **Appointment Tracking** - Set next appointment and dosage increase dates
- 🔔 **Reminders** - Daily notifications and upcoming event alerts
- 🏆 **Sticker Rewards** - 30 fun stickers to collect (one per day)
- 👶 **Kid-Friendly View** - Colorful, engaging interface for your child
- 👨‍👩‍👦 **Parent Dashboard** - Manage settings and view calendar

## Quick Start

### 1. Set Up Supabase

1. Create a free account at [supabase.com](https://supabase.com)
2. Create a new project
3. Go to SQL Editor and run the schema from `supabase/schema.sql`
4. Go to Settings > API to get your project URL and anon key

### 2. Configure Environment

```bash
# Copy the example env file
cp .env.example .env

# Edit .env and add your Supabase credentials
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Install & Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### 4. Open the App

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Deployment

### Deploy to Vercel (Free)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repo
3. Add environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
4. Deploy!

### Deploy to Netlify (Free)

1. Push your code to GitHub
2. Go to [netlify.com](https://netlify.com) and import your repo
3. Add environment variables in Site Settings > Build & Deploy
4. Deploy!

## Tech Stack

- **Frontend**: React + Vite
- **Backend**: Supabase (Auth + PostgreSQL)
- **Styling**: CSS (Mobile-first)
- **PWA**: Vite PWA Plugin

## Project Structure

```
pancake-app/
├── src/
│   ├── components/      # Reusable UI components
│   │   ├── Calendar.jsx
│   │   ├── Confetti.jsx
│   │   ├── Navigation.jsx
│   │   ├── ProgressDisplay.jsx
│   │   └── StickerCollection.jsx
│   ├── pages/           # Page components
│   │   ├── ChildView.jsx
│   │   ├── ParentDashboard.jsx
│   │   └── Login.jsx
│   ├── lib/             # Utilities
│   │   └── supabase.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── supabase/
│   └── schema.sql       # Database schema
├── package.json
└── vite.config.js
```

## Usage

### For Parents

1. Sign up with email/password
2. Set your child's current dosage amount
3. Set the next increase date and appointment date
4. Configure daily reminder time
5. View the calendar to see completed days

### For Kids

1. Open the Kids view (🥞 tab)
2. Press the big pancake button when done eating
3. Watch the confetti celebration!
4. Collect stickers every day
5. Watch the progress bar grow

## License

MIT
