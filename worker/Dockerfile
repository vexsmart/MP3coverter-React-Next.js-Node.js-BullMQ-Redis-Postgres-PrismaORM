# --- Development ---
FROM node:20-slim AS dev

WORKDIR /app

# Install yt-dlp and ffmpeg
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
      python3 \
      ffmpeg \
      curl \
      ca-certificates \
    && curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp \
    && chmod a+rx /usr/local/bin/yt-dlp \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Enable pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

# Copy workspace root files
COPY pnpm-workspace.yaml package.json* ./
COPY packages/ ./packages/
COPY worker/package.json ./worker/

# Install dependencies
RUN cd worker && pnpm install 2>/dev/null || true

# Copy source
COPY worker/ ./worker/

# Create storage directory
RUN mkdir -p /app/storage

WORKDIR /app/worker
CMD ["pnpm", "dev"]

# --- Production ---
FROM node:20-slim AS prod

WORKDIR /app

RUN apt-get update && \
    apt-get install -y --no-install-recommends \
      python3 \
      ffmpeg \
      curl \
      ca-certificates \
    && curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp \
    && chmod a+rx /usr/local/bin/yt-dlp \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

RUN corepack enable && corepack prepare pnpm@latest --activate

COPY pnpm-workspace.yaml package.json* ./
COPY packages/ ./packages/
COPY worker/ ./worker/

RUN cd worker && pnpm install --prod 2>/dev/null || true
RUN cd worker && pnpm build

RUN mkdir -p /app/storage

WORKDIR /app/worker
CMD ["node", "dist/index.js"]
