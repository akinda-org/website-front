# Build Stage - Only build the application
FROM node:18-alpine AS builder

# Install dependencies first for better layer caching
WORKDIR /app
COPY package*.json ./

# Use npm ci for faster, reliable, reproducible builds
RUN npm ci --silent && npm cache clean --force

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Final stage - Just copy built files
FROM alpine:latest

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create app directory
WORKDIR /app

# Copy built assets from builder
COPY --from=builder /app/dist ./dist

# Create non-root user for security
RUN addgroup -g 1001 -S appuser && \
    adduser -S appuser -u 1001

# Change ownership of app directory
RUN chown -R appuser:appuser /app

# Switch to non-root user
USER appuser

# Expose port (nginx on server will handle this)
EXPOSE 3000

# Simple command to keep container running
# The actual serving will be handled by nginx on the server
CMD ["dumb-init", "--", "sh", "-c", "echo 'Frontend build ready for nginx serving' && sleep infinity"]
