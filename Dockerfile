# Build Stage - Only build the application
FROM node:20-alpine AS builder

# Install dependencies first for better layer caching
WORKDIR /app
COPY package.json yarn.lock ./

# Use yarn for faster, reliable, reproducible builds
RUN yarn install --frozen-lockfile --silent && yarn cache clean

# Copy source code
COPY . .

# Build the application
RUN yarn build

# Final stage - Serve files with serve (Node.js static server)
FROM node:20-alpine

# Install serve globally for serving static files
RUN npm install -g serve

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

# Expose port 5050
EXPOSE 5050

# Serve files using serve (proper static file server for SPAs)
CMD ["serve", "-s", "dist", "-l", "5050"]
