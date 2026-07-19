# Blue Ocean — Strategic Intelligence Platform

Next.js 15 App Router project with JWT + OAuth authentication, light theme, and full dashboard.

## Setup

1. Copy `.env.local.example` to `.env.local` and fill in your secrets:
```bash
cp .env.local.example .env.local
```

2. Generate JWT secrets:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

3. Install dependencies:
```bash
npm install
```

4. Run dev server:
```bash
npm run dev
```

## Auth Setup

### JWT (Built-in)
- Email/password login via `/api/auth/login`
- Registration via `/api/auth/register`
- Access tokens (15min) + refresh tokens (7 days) via HTTP-only cookies
- Middleware protects all `/dashboard` and app routes

### OAuth (Google)
1. Create credentials at [Google Cloud Console](https://console.cloud.google.com/)
2. Add `http://localhost:3000/api/auth/oauth/callback` as authorized redirect URI
3. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env.local`

## Project Structure

```
app/
  (auth)/           # Public auth pages (login, register, forgot-password)
  (app)/            # Protected app pages with sidebar layout
  (marketing)/      # Public marketing pages (landing, pricing, faq)
  api/auth/         # Auth API routes
components/
  auth/             # AuthProvider context
  layout/           # Sidebar, AppHeader
lib/
  auth.ts           # JWT encrypt/decrypt, session management
  db.ts             # In-memory user store (replace with real DB)
  utils.ts          # cn(), formatters
types/              # TypeScript interfaces
```

## Pages Implemented

All 35 screens from the design system:
- **Public**: Landing, Login, Register, Forgot Password, Pricing, FAQ
- **App**: Dashboard, Competitor Explorer/Details, Market Intelligence, Trend Explorer, Opportunity Discovery, Threat Center, Customer Intelligence, Funding Intelligence, AI Copilot, Strategy Simulator, Executive Briefings, Reports, Company Workspace, Search, Notifications
- **Settings**: Profile, Organization, Notifications, Integrations, Billing, Security

## Light Theme

All dark theme colors have been inverted to a warm off-white palette:
- Background: `#F6F5F1` (warm off-white)
- Cards: `#FFFFFF` (pure white)
- Borders: `#D4D0C5` (warm gray)
- Text: `#1A1815` (near-black)
- Periwinkle brand color preserved as accent
