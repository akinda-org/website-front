# Multi-stage build for optimized production image
FROM node:20-alpine AS base

WORKDIR /app

# Install dependencies only when needed
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --only=production --silent && \
    npm cache clean --force

# Build stage
FROM base AS builder
COPY package.json package-lock.json ./

# Install all dependencies for building
RUN npm ci --silent --no-audit --no-fund && \
    npm cache clean --force

# Copy source code
COPY . .

# Build the application
RUN npm run build:ci

# Production stage - serve static files with Node.js
FROM node:20-alpine AS production

WORKDIR /app

# Install serve package for serving static files
RUN npm install -g serve

# Copy built application from builder stage
COPY --from=builder /app/dist ./dist

# Create non-root user
RUN addgroup -g 1001 -S appuser && \
    adduser -S appuser -u 1001 && \
    chown -R appuser:appuser /app

# Switch to non-root user
USER appuser

# Expose port 3000
EXPOSE 5050

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1

# Start serving the built application
CMD ["serve", "-s", "dist", "-l", "5050"]
