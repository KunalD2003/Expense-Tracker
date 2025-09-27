@echo off
REM Balance Tracker Backend Startup Script for Windows

echo 🚀 Starting Balance Tracker Backend...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18 or higher.
    pause
    exit /b 1
)

REM Check if .env file exists
if not exist .env (
    echo ⚠️  .env file not found. Creating from env.example...
    if exist env.example (
        copy env.example .env
        echo ✅ .env file created. Please update the configuration.
    ) else (
        echo ❌ env.example file not found. Please create .env file manually.
        pause
        exit /b 1
    )
)

REM Install dependencies if node_modules doesn't exist
if not exist node_modules (
    echo 📦 Installing dependencies...
    npm install
)

REM Create logs directory
if not exist logs mkdir logs

REM Start the application
echo 🎯 Starting application...
if "%NODE_ENV%"=="production" (
    echo 🏭 Running in production mode
    npm start
) else (
    echo 🔧 Running in development mode
    npm run dev
)

pause
