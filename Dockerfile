# =====================================================================
# DOCKERFILE - PORTAL RESMI DPP WALUBI
# Multi-stage production build: Node.js 20 Alpine + Vite Build + Express
# =====================================================================

# Stage 1: Build Frontend Assets
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies frontend
COPY package*.json ./
RUN npm install

# Copy source code dan build SPA React
COPY . .
RUN npm run build

# Stage 2: Production Server Runner
FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=5000

# Install dependencies backend server
COPY package*.json ./
COPY server/package*.json ./server/
RUN cd server && npm install --omit=dev

# Salin output build frontend dan berkas server
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/public ./public
COPY --from=builder /app/server ./server
COPY --from=builder /app/database ./database
COPY --from=builder /app/scripts ./scripts

# Pastikan direktori data, uploads, dan backups tersedia
RUN mkdir -p /app/public/uploads /app/server/data /app/server/backups

# Expose port HTTP REST API & Standalone SPA
EXPOSE 5000

# Health check container
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/api/health || exit 1

# Menjalankan backend server
CMD ["node", "server/index.js"]
