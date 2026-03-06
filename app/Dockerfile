# --- Development ---
FROM node:20-alpine AS dev

# Install Prisma dependencies
RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

# Enable pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

# Copy workspace files
COPY pnpm-workspace.yaml package.json* ./
COPY app/package.json ./app/
COPY worker/package.json ./worker/
COPY packages/ ./packages/

# Install dependencies (workspace root)
RUN pnpm install 2>/dev/null || true

# Copy app source
COPY app/ ./app/

WORKDIR /app/app
RUN npx prisma generate

EXPOSE 3000
CMD ["pnpm", "dev"]

# --- Production ---
FROM node:20-alpine AS builder

# Install Prisma dependencies
RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

# Enable pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

COPY pnpm-workspace.yaml package.json* ./
COPY app/package.json ./app/
COPY worker/package.json ./worker/
COPY packages/ ./packages/

# Install dependencies
RUN pnpm install --frozen-lockfile 2>/dev/null || pnpm install

# Copy full app source
COPY app/ ./app/

WORKDIR /app/app
RUN npx prisma generate
RUN pnpm build

FROM node:20-alpine AS prod

# Install Prisma runtime dependencies
RUN apk add --no-cache openssl libc6-compat

WORKDIR /app/app

COPY --from=builder /app/app/.next/standalone ./
COPY --from=builder /app/app/.next/static ./.next/static
COPY --from=builder /app/app/public ./public
COPY --from=builder /app/app/node_modules/.prisma ./node_modules/.prisma

EXPOSE 3000
ENV NODE_ENV=production
CMD ["node", "server.js"]
