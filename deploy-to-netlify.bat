@echo off
echo 🚀 Starting Netlify Deployment...

REM Check if Netlify CLI is installed
netlify --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Netlify CLI is not installed. Installing...
    npm install -g netlify-cli
)

REM Navigate to frontend directory
cd frontend

REM Check if build directory exists, if not build the project
if not exist "build" (
    echo 📦 Building the project...
    npm run build
)

REM Deploy to Netlify
echo 🌐 Deploying to Netlify...
netlify deploy --prod

echo ✅ Deployment complete!
echo 🔗 Your site is now live on Netlify!
echo.
echo 📝 Next steps:
echo 1. Set environment variables in Netlify dashboard
echo 2. Update CORS settings in your backend
echo 3. Test your deployment
echo.
echo 📖 See DEPLOYMENT.md for detailed instructions

pause
