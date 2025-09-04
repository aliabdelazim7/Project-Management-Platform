@echo off
echo 🚀 Deploying dist folder to Netlify...

REM Check if Netlify CLI is installed
netlify --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Netlify CLI is not installed. Installing...
    npm install -g netlify-cli
)

REM Navigate to dist directory
cd dist

REM Deploy to Netlify
echo 🌐 Deploying to Netlify...
netlify deploy --prod --dir=.

echo ✅ Deployment complete!
echo 🔗 Your site is now live on Netlify!
echo.
echo 📝 Next steps:
echo 1. Set environment variables in Netlify dashboard
echo 2. Update CORS settings in your backend
echo 3. Test your deployment
echo.
echo 📖 See dist/README.md for detailed instructions

pause
