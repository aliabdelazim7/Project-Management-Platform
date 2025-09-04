@echo off
echo 🚀 Starting Project Management Platform...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

echo 📦 Installing dependencies...

REM Install root dependencies
npm install

REM Install backend dependencies
echo 🔧 Installing backend dependencies...
cd backend
npm install
cd ..

REM Install frontend dependencies
echo 🎨 Installing frontend dependencies...
cd frontend
npm install
cd ..

echo ✅ Dependencies installed successfully!

echo.
echo 🔧 Next steps:
echo 1. Copy backend/env.example to backend/.env
echo 2. Configure your environment variables in backend/.env
echo 3. Start MongoDB (if using local instance)
echo 4. Run 'npm run dev' to start both backend and frontend
echo.
echo 🌐 The application will be available at:
echo    - Backend API: http://localhost:5000
echo    - Frontend: http://localhost:3000
echo.
echo 🎯 Demo credentials:
echo    - Email: demo@example.com
echo    - Password: demo123
echo.
echo Happy coding! 🎉
pause
