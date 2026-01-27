#!/bin/bash

# Deploy script for Vite React.js application
# This script kills processes on port 5150, builds new image, and runs container

set -e  # Exit on any error

echo "🚀 Starting deployment process..."

# Configuration
CONTAINER_NAME="web-admin-container"
IMAGE_NAME="web-admin"
PORT="5150"
PROJECT_DIR="/path/to/your/project"  # Update this path

# Function to kill processes on port 5150
kill_port_processes() {
    echo "🔫 Killing processes on port $PORT..."
    
    # Find and kill processes using port 5150
    PIDS=$(sudo lsof -ti:$PORT 2>/dev/null || true)
    
    if [ -n "$PIDS" ]; then
        echo "Found processes on port $PORT: $PIDS"
        echo "$PIDS" | xargs -r sudo kill -9
        echo "✅ Killed processes on port $PORT"
    else
        echo "ℹ️  No processes found on port $PORT"
    fi
}

# Function to stop and remove existing containers
cleanup_containers() {
    echo "🧹 Cleaning up existing containers..."
    
    # Stop and remove existing container
    if docker ps -a --format "table {{.Names}}" | grep -q "^${CONTAINER_NAME}$"; then
        echo "Stopping existing container: $CONTAINER_NAME"
        docker stop $CONTAINER_NAME || true
        docker rm $CONTAINER_NAME || true
        echo "✅ Removed existing container"
    else
        echo "ℹ️  No existing container found"
    fi
}

# Function to build new Docker image
build_image() {
    echo "🔨 Building new Docker image..."
    
    # Build the image
    docker build -t $IMAGE_NAME .
    
    if [ $? -eq 0 ]; then
        echo "✅ Docker image built successfully"
    else
        echo "❌ Docker build failed"
        exit 1
    fi
}

# Function to run new container
run_container() {
    echo "🏃 Running new container..."
    
    # Run the new container
    docker run -d \
        --name $CONTAINER_NAME \
        --restart unless-stopped \
        -p $PORT:$PORT \
        $IMAGE_NAME
    
    if [ $? -eq 0 ]; then
        echo "✅ Container started successfully"
    else
        echo "❌ Failed to start container"
        exit 1
    fi
}

# Function to perform health check
health_check() {
    echo "🏥 Performing health check..."
    
    # Wait for container to be ready
    echo "Waiting for container to be ready..."
    sleep 10
    
    # Check if container is running
    if ! docker ps --format "table {{.Names}}" | grep -q "^${CONTAINER_NAME}$"; then
        echo "❌ Container is not running"
        return 1
    fi
    
    # Try to access the application
    if curl -f http://localhost:$PORT/health 2>/dev/null || curl -f http://localhost:$PORT/ 2>/dev/null; then
        echo "✅ Health check passed! Application is accessible on port $PORT"
        return 0
    else
        echo "❌ Health check failed! Application is not responding"
        return 1
    fi
}

# Function to create backup
create_backup() {
    echo "💾 Creating backup of working image..."
    
    # Tag current working image as backup
    docker tag $IMAGE_NAME ${IMAGE_NAME}-backup
    
    echo "✅ Backup created: ${IMAGE_NAME}-backup"
}

# Function to rollback
rollback() {
    echo "🔄 Rolling back to previous version..."
    
    # Stop current container
    docker stop $CONTAINER_NAME || true
    docker rm $CONTAINER_NAME || true
    
    # Check if backup exists
    if docker images --format "table {{.Repository}}" | grep -q "^${IMAGE_NAME}-backup$"; then
        echo "Restoring from backup..."
        docker run -d \
            --name $CONTAINER_NAME \
            --restart unless-stopped \
            -p $PORT:$PORT \
            ${IMAGE_NAME}-backup
        
        echo "✅ Rollback completed"
    else
        echo "❌ No backup found for rollback"
        exit 1
    fi
}

# Main deployment process
main() {
    echo "📋 Deployment steps:"
    echo "1. Kill processes on port $PORT"
    echo "2. Clean up existing containers"
    echo "3. Build new Docker image"
    echo "4. Run new container"
    echo "5. Perform health check"
    echo "6. Create backup"
    echo ""
    
    # Step 1: Kill processes on port 5150
    kill_port_processes
    
    # Step 2: Clean up existing containers
    cleanup_containers
    
    # Step 3: Build new image
    build_image
    
    # Step 4: Run new container
    run_container
    
    # Step 5: Health check
    if health_check; then
        # Step 6: Create backup
        create_backup
        echo ""
        echo "🎉 Deployment completed successfully!"
        echo "🌐 Application is running on: http://localhost:$PORT"
    else
        echo ""
        echo "❌ Health check failed! Attempting rollback..."
        rollback
        exit 1
    fi
}

# Run main function
main "$@"
