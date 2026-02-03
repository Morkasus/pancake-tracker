# Pancake Allergen Treatment Tracking App

## Purpose
A simple mobile-responsive web application to help parents track their child's daily pancake allergen treatment (oral immunotherapy). The app provides visual progress tracking, kid-friendly sticker rewards, and reminders to ensure consistent treatment adherence.

## Target Users
- **Parents**: Manage treatment schedule, update dosages, track appointments
- **Child**: Visual engagement through progress display and sticker collection

## Core Features

### 1. Daily Tracking
- Mark whether child ate pancake today (Yes/No button)
- View history of completed days in calendar format
- Timestamp each completion

### 2. Dosage Management
- Display current pancake amount (½, ⅝, ¾, ⅞, 1 pancake)
- Set and update next dosage increase date
- View dosage progression timeline

### 3. Appointment Tracking
- Set and update next appointment date
- View upcoming appointments
- Countdown to next appointment

### 4. Notifications
- Daily reminder at configurable time (e.g., "Time for pancake!")
- Alert 3 days before dosage increase
- Reminder 1 week and 1 day before appointments

### 5. Reward System
- Earn one sticker per completed day
- Collection of ~30 themed stickers
- Celebration animation when marking completion
- Display sticker collection grid

## User Interfaces

### Parent Dashboard
- Simple form to edit:
  - Current dosage amount
  - Next increase date
  - Next appointment date
  - Notification time preferences
- Calendar view showing completed days
- List of upcoming events (increases, appointments)
- Treatment statistics (streak count, total days completed)

### Child View
- Large, colorful "I ate my pancake!" button
- Visual progress indicator (progress bar or chart)
- Sticker collection display grid
- Current streak counter
- Fun animations on completion

## Technical Stack

### Frontend
- **Framework**: React
- **PWA**: Basic Progressive Web App features (installable, app-like experience)
- **Styling**: Mobile-first responsive design
- **Hosting**: Vercel or Netlify (free tier)

### Backend and Database
- **Platform**: Supabase (free tier)
  - Authentication (email/password)
  - PostgreSQL database
  - Real-time subscriptions
  - Row-level security

### Notifications
- Web Push API for browser notifications
- Scheduled via backend cron jobs or Supabase functions

## Data Models

### User
- id
- email
- password (hashed)
- created_at
- notification_time (e.g., "08:00")

### Treatment
- id
- user_id (foreign key)
- current_amount (enum: 0.5, 0.625, 0.75, 0.875, 1.0)
- next_increase_date
- next_appointment_date
- created_at
- updated_at

### DailyLog
- id
- user_id (foreign key)
- date
- completed (boolean)
- completed_at (timestamp)
- sticker_earned (sticker reference)

### Sticker
- id
- name
- image_url
- theme (e.g., animals, space, food)
- order_number (1-30)

## Features Scope

### Initial Version (MVP)
- Email/password authentication
- Daily completion tracking
- Dosage and appointment management
- Basic notifications
- 30 stickers (one per day, unlocked in order)
- Parent and child views
- Calendar display

### Future Enhancements (Optional)
- Offline support with background sync
- Multiple child profiles per account
- Custom sticker themes
- Export treatment history
- Share progress with doctor
- Advanced statistics and charts

## Design Considerations

### Mobile-First
- Optimized for smartphone screens (320px-428px)
- Touch-friendly buttons (min 44px tap targets)
- Simple navigation
- Fast loading

### Kid-Friendly
- Bright, cheerful colors
- Large, clear fonts
- Simple interactions
- Immediate visual feedback
- Positive reinforcement

### Privacy and Security
- Secure password storage (bcrypt/Supabase auth)
- HTTPS only
- Data belongs to user account
- No third-party tracking
- Optional data export/deletion

## Deployment

- **Frontend**: Vercel/Netlify free tier (automatic deployment from Git)
- **Backend**: Supabase free tier (500MB database, 50,000 monthly active users)
- **Domain**: Free subdomain (e.g., pancake-tracker.vercel.app)
- **SSL**: Included free

## Success Criteria
- Parents can easily track daily completion
- Child is engaged and motivated by stickers
- Reminders help maintain consistent treatment schedule
- App works smoothly on smartphones
- No hosting costs
