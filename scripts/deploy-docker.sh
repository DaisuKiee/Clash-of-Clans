#!/bin/bash

# Docker Deployment Script
# This script builds and deploys the application using Docker Compose

set -e  # Exit on error

echo "=================================="
echo "COC Network - Docker Deployment"
echo "=================================="
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "Error: .env file not found!"
    echo "Please copy .env.example to .env and configure your environment variables."
    exit 1
fi

# Check if docker is installed
if ! command -v docker &> /dev/null; then
    echo "Error: Docker is not installed!"
    echo "Please install Docker: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if docker-compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "Error: Docker Compose is not installed!"
    echo "Please install Docker Compose: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✓ Docker and Docker Compose are installed"
echo ""

# Load environment variables
source .env

# Verify required environment variables
if [ -z "$COC_API_TOKEN" ]; then
    echo "Error: COC_API_TOKEN is not set in .env file"
    exit 1
fi

if [ -z "$JWT_SECRET" ]; then
    echo "Error: JWT_SECRET is not set in .env file"
    exit 1
fi

echo "✓ Environment variables loaded"
echo ""

# Stop existing containers
echo "Stopping existing containers..."
docker-compose down

# Build images
echo ""
echo "Building Docker images..."
docker-compose build --no-cache

# Start services
echo ""
echo "Starting services..."
docker-compose up -d

# Wait for services to be healthy
echo ""
echo "Waiting for services to be ready..."
sleep 10

# Check service health
echo ""
echo "Checking service health..."

# Check MongoDB
if docker-compose ps mongodb | grep -q "healthy"; then
    echo "✓ MongoDB is healthy"
else
    echo "✗ MongoDB is not healthy"
fi

# Check API
if docker-compose ps api | grep -q "healthy\|running"; then
    echo "✓ API is running"
else
    echo "✗ API is not running"
fi

# Check Web
if docker-compose ps web | grep -q "healthy\|running"; then
    echo "✓ Web is running"
else
    echo "✗ Web is not running"
fi

echo ""
echo "=================================="
echo "Deployment Complete!"
echo "=================================="
echo ""
echo "Services:"
echo "  - Frontend: http://localhost:8080"
echo "  - API:      http://localhost:5000"
echo "  - MongoDB:  mongodb://localhost:27017"
echo ""
echo "View logs:"
echo "  docker-compose logs -f"
echo ""
echo "Stop services:"
echo "  docker-compose down"
echo ""
