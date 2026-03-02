# Boggart

AI-powered psychological profiling and personalized content generation. Boggart ingests your digital life (Gmail, Calendar, Drive, YouTube, Contacts) and constructs a detailed psychological profile, then uses that understanding to generate hyper-personalized advertising content.

## Architecture

Monorepo with three packages:

- **`packages/shared`** — Shared TypeScript types (entities, profiles, API contracts)
- **`packages/server`** — Express backend (Google OAuth, data ingestion pipeline, Claude for profiling, Nano Banana 2 for image generation)
- **`packages/web`** — React frontend (Vite, single-page app)

## Setup

### Prerequisites

- Node.js 18+
- npm

### Install

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```
ANTHROPIC_API_KEY=...          # Required — Claude API key
GOOGLE_CLIENT_ID=...           # Required — Google OAuth client ID
GOOGLE_CLIENT_SECRET=...       # Required — Google OAuth client secret
SESSION_SECRET=...             # Required — Express session secret
GOOGLE_AI_API_KEY=...          # Optional — Gemini API key for image generation
```

Optional Cloudflare R2 variables for media storage:

```
R2_ACCOUNT_ID=...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET_NAME=...
R2_PUBLIC_URL=...
```

### Development

```bash
npm run dev           # Run server + web concurrently
npm run dev:server    # Server only
npm run dev:web       # Web only
```

### Production Build

```bash
npm run build         # Build the web frontend
npm start             # Start the production server
```

## Deployment

Deployed on [Railway](https://railway.app) via CLI:

```bash
railway up
```

## How It Works

1. **Ingest** — Connects to Google APIs (Gmail, Calendar, Drive, YouTube, Contacts) and pulls in your digital footprint
2. **Profile** — Uses Claude to analyze the data and build a psychological profile (Big Five traits, motivations, fears, communication style, routines, values)
3. **Generate** — Creates personalized ad content (strategy, visual concept, copy) with images generated via Nano Banana 2
