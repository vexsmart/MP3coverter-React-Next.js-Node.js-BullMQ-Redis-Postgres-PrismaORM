# YTConvert 🚀

A premium, full-stack YouTube to MP3/MP4 converter built with **Next.js 15**, **BullMQ**, **Redis**, and **PostgreSQL**.

![YTConvert Preview](https://via.placeholder.com/1200x630/0f172a/ffffff?text=YTConvert+Portfolio+Preview)

## ✨ Features

- **High-Quality Conversion**: Support for MP3 (up to 320kbps) and MP4 (up to 1080p).
- **Playlist Support**: Effortlessly convert entire YouTube playlists in one go.
- **Audio Trimming**: Visual waveform editor to trim audio segments before downloading.
- **Real-Time Progress**: Live updates during conversion using Server-Sent Events (SSE).
- **User Accounts**: Secure authentication to save your download history.
- **Premium Design**: Modern dark-mode UI with glassmorphism and smooth micro-animations.
- **Self-Hosted**: Fully containerized with Docker and Docker Compose.

## 🏗️ Architecture

The project follows a decoupled architecture for maximum reliability and performance:

- **Frontend**: Next.js 15 (App Router) with Tailwind CSS v4.
- **API**: Next.js Server Actions and Route Handlers.
- **Worker**: Node.js processor using **BullMQ** to handle heavy `yt-dlp` and `ffmpeg` tasks.
- **Queue**: **Redis** for efficient job management.
- **Database**: **PostgreSQL** with **Prisma ORM** for user data and conversion history.
- **Tools**: Powered by `yt-dlp` for extraction and `ffmpeg` for high-fidelity encoding.

## 🛠️ Tech Stack

- **Core**: TypeScript, Node.js
- **Frontend**: React 19, Next.js 15, Lucide Icons, WaveSurfer.js
- **Styling**: Tailwind CSS v4 (OKLCH color space)
- **Auth**: NextAuth.js v5
- **Backend/Worker**: BullMQ, IORedis, Prisma
- **Infra**: Docker, Docker Compose, PostgreSQL, Redis

## 🚀 Getting Started

### Prerequisites

- [Docker](https://www.docker.com/) and [Docker Compose](https://docs.docker.com/compose/)
- [pnpm](https://pnpm.io/) (optional, for local development)

### Setup & Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/NewMP3converter.git
   cd NewMP3converter
   ```

2. **Configure Environment**:
   Copy the example environment file and fill in your secrets.
   ```bash
   cp .env.example .env
   ```

3. **Start the Application**:
   Launch the entire stack using Docker Compose.
   ```bash
   docker compose up --build
   ```

4. **Access the App**:
   Once the containers are running, open [http://localhost:3000](http://localhost:3000) in your browser.

## 📂 Project Structure

```text
├── app/              # Next.js Frontend & API
├── worker/           # BullMQ Worker Process (yt-dlp/ffmpeg)
├── packages/
│   └── shared/       # Shared Types & Constants
├── docker-compose.yml # Infra & Service Orchestration
└── pnpm-workspace.yaml
```

## 📜 License

This project is for educational/personal use. Please ensure you comply with YouTube's Terms of Service.

---
Built with ❤️ for the portfolio.
