# Use a single stage for building to simplify workspace linking in monorepo
FROM node:22-alpine AS builder
WORKDIR /app

# Copy the entire project first to ensure all workspace package.json files are available
COPY . .

# Install dependencies (must happen after COPY . . to link workspaces)
RUN npm install --legacy-peer-deps

# Load environment variables for build-time requirements
COPY .env.production.local .env.production.local
# Pre-create data dir so eager SQLite/libsql opens during page data collection don't crash
RUN mkdir -p /app/data
RUN set -a && . ./.env.production.local && set +a && npm run build

# --- Stage 3: runner ---
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Set correct permissions for Next.js standalone output
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Create data directory for any local sqlite fallbacks
RUN mkdir -p /app/data && chown nextjs:nodejs /app/data

USER nextjs

EXPOSE 3000
ENV PORT=3000

CMD ["node", "server.js"]
