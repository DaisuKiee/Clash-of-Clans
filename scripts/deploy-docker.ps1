# PowerShell Docker Deployment Script
# This script builds and deploys the application using Docker Compose

$ErrorActionPreference = "Stop"

Write-Host "==================================" -ForegroundColor Green
Write-Host "COC Network - Docker Deployment" -ForegroundColor Green
Write-Host "==================================" -ForegroundColor Green
Write-Host ""

# Check if .env file exists
if (-not (Test-Path ".env")) {
    Write-Host "Error: .env file not found!" -ForegroundColor Red
    Write-Host "Please copy .env.example to .env and configure your environment variables."
    exit 1
}

# Check if docker is installed
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host "Error: Docker is not installed!" -ForegroundColor Red
    Write-Host "Please install Docker: https://docs.docker.com/get-docker/"
    exit 1
}

# Check if docker-compose is installed
if (-not (Get-Command docker-compose -ErrorAction SilentlyContinue)) {
    Write-Host "Error: Docker Compose is not installed!" -ForegroundColor Red
    Write-Host "Please install Docker Compose: https://docs.docker.com/compose/install/"
    exit 1
}

Write-Host "✓ Docker and Docker Compose are installed" -ForegroundColor Green
Write-Host ""

# Load environment variables
Get-Content .env | ForEach-Object {
    if ($_ -match '^\s*([^#][^=]+?)\s*=\s*(.+?)\s*$') {
        $name = $matches[1]
        $value = $matches[2]
        [Environment]::SetEnvironmentVariable($name, $value, "Process")
    }
}

# Verify required environment variables
if (-not $env:COC_API_TOKEN) {
    Write-Host "Error: COC_API_TOKEN is not set in .env file" -ForegroundColor Red
    exit 1
}

if (-not $env:JWT_SECRET) {
    Write-Host "Error: JWT_SECRET is not set in .env file" -ForegroundColor Red
    exit 1
}

Write-Host "✓ Environment variables loaded" -ForegroundColor Green
Write-Host ""

# Stop existing containers
Write-Host "Stopping existing containers..." -ForegroundColor Yellow
docker-compose down

# Build images
Write-Host ""
Write-Host "Building Docker images..." -ForegroundColor Yellow
docker-compose build --no-cache

# Start services
Write-Host ""
Write-Host "Starting services..." -ForegroundColor Yellow
docker-compose up -d

# Wait for services to be ready
Write-Host ""
Write-Host "Waiting for services to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Check service health
Write-Host ""
Write-Host "Checking service health..." -ForegroundColor Yellow

$mongoStatus = docker-compose ps mongodb | Select-String "healthy|running"
if ($mongoStatus) {
    Write-Host "✓ MongoDB is healthy" -ForegroundColor Green
} else {
    Write-Host "✗ MongoDB is not healthy" -ForegroundColor Red
}

$apiStatus = docker-compose ps api | Select-String "healthy|running"
if ($apiStatus) {
    Write-Host "✓ API is running" -ForegroundColor Green
} else {
    Write-Host "✗ API is not running" -ForegroundColor Red
}

$webStatus = docker-compose ps web | Select-String "healthy|running"
if ($webStatus) {
    Write-Host "✓ Web is running" -ForegroundColor Green
} else {
    Write-Host "✗ Web is not running" -ForegroundColor Red
}

Write-Host ""
Write-Host "==================================" -ForegroundColor Green
Write-Host "Deployment Complete!" -ForegroundColor Green
Write-Host "==================================" -ForegroundColor Green
Write-Host ""
Write-Host "Services:"
Write-Host "  - Frontend: http://localhost:8080"
Write-Host "  - API:      http://localhost:5000"
Write-Host "  - MongoDB:  mongodb://localhost:27017"
Write-Host ""
Write-Host "View logs:"
Write-Host "  docker-compose logs -f"
Write-Host ""
Write-Host "Stop services:"
Write-Host "  docker-compose down"
Write-Host ""
