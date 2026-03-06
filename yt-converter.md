# YouTube to MP3/MP4 Converter — Full-Stack App

## Goal
Build a personal/portfolio full-stack YouTube converter with Next.js frontend, Node.js BullMQ worker, PostgreSQL, and Docker Compose.

## Architecture

```
┌──────────────────────┐     ┌─────────┐     ┌────────────────────┐
│  Next.js App         │────▶│  Redis   │◀────│  Worker Process    │
│  (Frontend + API)    │     │ (BullMQ) │     │  (yt-dlp + ffmpeg) │
│                      │────▶│         │     │                    │
└──────────────────────┘     └─────────┘     └────────────────────┘
         │                                            │
         ▼                                            ▼
   ┌───────────┐                              ┌──────────────┐
   │ PostgreSQL│                              │ File Storage  │
   │ (Prisma)  │                              │ (Docker Vol)  │
   └───────────┘                              └──────────────┘
```

**Docker Compose services:** `app` (Next.js), `worker` (Node.js), `redis`, `postgres`

---

## Tasks

### Phase 1: Scaffolding
- [ ] Initialize Next.js 15 with TypeScript + Tailwind v4 in `./app`
- [ ] Create `./worker` directory for the BullMQ worker process
- [ ] Create `docker-compose.yml` with all 4 services
- [ ] Create shared `packages/shared` for types/constants between app and worker
- [ ] Configure monorepo with pnpm workspaces

→ Verify: `docker compose up` starts all 4 containers without errors

### Phase 2: Database + Auth
- [ ] Define Prisma schema: `User`, `Conversion`, `DownloadHistory`
- [ ] Set up NextAuth.js with credentials provider (email/password)
- [ ] Create auth pages: login + register
- [ ] Seed script for dev

→ Verify: Can register, login, logout. DB tables exist via `prisma studio`

### Phase 3: Conversion Pipeline (Core)
- [ ] Create API route `POST /api/convert` — validates URL, enqueues BullMQ job
- [ ] Create API route `GET /api/convert/[id]` — returns job status
- [ ] Create API route `GET /api/convert/[id]/download` — streams file
- [ ] Worker: `conversionProcessor.ts` — spawns yt-dlp + ffmpeg as child processes
- [ ] SSE endpoint `GET /api/convert/[id]/progress` for real-time progress
- [ ] Support quality selection (128/192/320 kbps) and format (mp3/mp4)

→ Verify: Paste a YouTube URL → see progress → download the MP3/MP4

### Phase 4: Frontend Pages
- [ ] Home page: URL input + format/quality selector + convert button
- [ ] Conversion status page: progress bar, real-time updates via SSE
- [ ] Download history page: user's past conversions
- [ ] Dashboard layout with sidebar navigation
- [ ] Dark mode with premium styling (glassmorphism, animations)

→ Verify: Full user flow works in browser: paste URL → convert → download

### Phase 5: Batch/Playlist + Audio Trimming
- [ ] Playlist detection: `yt-dlp --flat-playlist` to extract video list
- [ ] Batch UI: show playlist items, select/deselect, bulk convert
- [ ] WaveSurfer.js waveform preview for audio trimming
- [ ] Trim API: accept `startTime` + `endTime`, ffmpeg `-ss` and `-to`

→ Verify: Paste a playlist URL → see items → convert selected. Trim an audio file with waveform UI.

### Phase 6: Polish + Docker Production
- [ ] Multi-stage Dockerfiles (dev + prod)
- [ ] Health checks for all services
- [ ] Auto-cleanup: cron job to delete old files (24h expiry)
- [ ] Error handling: failed jobs, retry logic, user-friendly errors
- [ ] Loading states, skeleton screens, toast notifications
- [ ] README.md with setup instructions

→ Verify: `docker compose -f docker-compose.prod.yml up --build` runs clean production build

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind v4 |
| Auth | NextAuth.js v5 (Auth.js) |
| Database | PostgreSQL + Prisma |
| Queue | BullMQ + Redis |
| Worker | Node.js (child_process for yt-dlp/ffmpeg) |
| Real-time | Server-Sent Events (SSE) |
| Audio Trim UI | WaveSurfer.js |
| Validation | Zod |
| Containerization | Docker Compose |

## File Structure

```
antigravity/
├── app/                          # Next.js application
│   ├── src/
│   │   ├── app/                  # Routes (thin layer)
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── globals.css
│   │   │   ├── (auth)/
│   │   │   │   ├── login/page.tsx
│   │   │   │   └── register/page.tsx
│   │   │   ├── (dashboard)/
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── history/page.tsx
│   │   │   │   └── convert/[id]/page.tsx
│   │   │   └── api/
│   │   │       ├── auth/[...nextauth]/route.ts
│   │   │       └── convert/
│   │   │           ├── route.ts
│   │   │           └── [id]/
│   │   │               ├── route.ts
│   │   │               ├── download/route.ts
│   │   │               └── progress/route.ts
│   │   ├── features/
│   │   │   ├── converter/        # URL input, format selector, progress
│   │   │   ├── history/          # Download history
│   │   │   ├── trimmer/          # WaveSurfer audio trim
│   │   │   └── auth/             # Auth components
│   │   ├── shared/
│   │   │   ├── components/ui/    # Button, Input, Card, Progress
│   │   │   ├── lib/              # utils, constants
│   │   │   └── hooks/            # useSSE, useConversion
│   │   └── server/
│   │       ├── db/               # Prisma client
│   │       ├── auth/             # NextAuth config
│   │       └── queue/            # BullMQ job enqueue helpers
│   ├── prisma/
│   │   └── schema.prisma
│   ├── Dockerfile
│   └── package.json
│
├── worker/                       # BullMQ worker process
│   ├── src/
│   │   ├── index.ts              # Worker entry point
│   │   ├── processors/
│   │   │   ├── convertProcessor.ts
│   │   │   └── playlistProcessor.ts
│   │   ├── services/
│   │   │   ├── ytdlp.ts          # yt-dlp wrapper
│   │   │   └── ffmpeg.ts         # ffmpeg wrapper
│   │   └── utils/
│   │       └── fileCleanup.ts
│   ├── Dockerfile
│   └── package.json
│
├── packages/
│   └── shared/                   # Shared types & constants
│       ├── src/
│       │   ├── types.ts
│       │   └── constants.ts
│       └── package.json
│
├── docker-compose.yml            # Development
├── docker-compose.prod.yml       # Production
├── pnpm-workspace.yaml
└── .env.example
```

## Database Schema (Prisma)

```prisma
model User {
  id           String       @id @default(cuid())
  email        String       @unique
  passwordHash String
  name         String?
  conversions  Conversion[]
  createdAt    DateTime     @default(now())
}

model Conversion {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  videoUrl    String
  videoTitle  String?
  thumbnail   String?
  duration    Int?          // seconds
  format      String        // "mp3" | "mp4"
  quality     String        // "128" | "192" | "320" | "720p" | "1080p"
  status      String        // "queued" | "processing" | "completed" | "failed"
  progress    Int      @default(0)  // 0-100
  filePath    String?
  fileSize    Int?
  error       String?
  trimStart   Float?        // seconds
  trimEnd     Float?        // seconds
  playlistId  String?       // group batch items
  createdAt   DateTime @default(now())
  completedAt DateTime?
}
```

## Verification Plan

### Automated Tests
1. **Unit tests** (worker): `cd worker && pnpm test`
   - Test yt-dlp wrapper parsing
   - Test ffmpeg command construction
   - Test job status transitions
2. **API tests** (app): `cd app && pnpm test`
   - Test route handlers with mocked queue
   - Test auth flow
   - Test validation (invalid URLs, missing params)
3. **Docker build**: `docker compose build` — all images build without errors

### Manual Verification
1. Run `docker compose up` → all 4 services start, logs are clean
2. Open `http://localhost:3000` → register a new account → login
3. Paste a short YouTube URL → select MP3 320kbps → click Convert
4. Watch real-time progress bar → download the file when complete
5. Check download history page → see the conversion listed
6. Paste a playlist URL → see items listed → select a few → convert all
7. Open audio trimmer on a completed conversion → adjust waveform → download trimmed clip

## Notes
- Files are stored in a Docker volume, auto-deleted after 24 hours
- yt-dlp and ffmpeg are installed in the worker Docker image via apt
- Worker communicates with the app via Redis (BullMQ events) and PostgreSQL (status updates)
- SSE is used for real-time progress instead of WebSocket (simpler, no library needed)
