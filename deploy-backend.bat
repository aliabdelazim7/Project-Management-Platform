@echo off
echo 🚀 Deploying Backend to Heroku...

echo.
echo 📋 Prerequisites:
echo 1. Heroku CLI installed
echo 2. Heroku account created
echo 3. MongoDB addon available
echo.

REM Check if Heroku CLI is installed
heroku --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Heroku CLI is not installed. Installing...
    npm install -g heroku
)

REM Navigate to backend directory
cd backend

echo.
echo 🔐 Logging into Heroku...
heroku login

echo.
echo 🏗️ Creating Heroku app...
set /p APP_NAME="Enter your Heroku app name (or press Enter for auto-generated): "
if "%APP_NAME%"=="" (
    heroku create
) else (
    heroku create %APP_NAME%
)

echo.
echo 📊 Adding MongoDB addon...
heroku addons:create mongolab:sandbox

echo.
echo ⚙️ Setting environment variables...
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your-super-secret-jwt-key-2024
heroku config:set JWT_REFRESH_SECRET=your-super-secret-refresh-key-2024

echo.
echo 🚀 Deploying to Heroku...
git add .
git commit -m "Deploy backend to Heroku"
git push heroku main

echo.
echo ✅ Backend deployed successfully!
echo.
echo 📋 Next steps:
echo 1. Get your backend URL: heroku info
echo 2. Set REACT_APP_API_URL in Netlify dashboard
echo 3. Redeploy your frontend
echo.
echo 🔗 Your backend URL will be: https://your-app-name.herokuapp.com

pause
