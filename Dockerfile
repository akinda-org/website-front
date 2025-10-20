# Optimized Dockerfile for faster builds
FROM node:20-alpine

# Install dependencies first for better layer caching
WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install all dependencies (including dev dependencies for dev server)
RUN npm ci --silent && \
    npm cache clean --force

# Copy source code
COPY . .

# Create non-root user
RUN addgroup -g 1001 -S appuser && \
    adduser -S appuser -u 1001 && \
    chown -R appuser:appuser /app

# Switch to non-root user
USER appuser

# Expose port 5050
EXPOSE 5050

# Start application
CMD ["npm", "start"]
