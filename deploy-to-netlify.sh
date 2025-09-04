#!/bin/bash

# 🚀 Netlify Deployment Script
# This script helps you deploy your frontend to Netlify

echo "🚀 Starting Netlify Deployment..."

# Check if Netlify CLI is installed
if ! command -v netlify &> /dev/null; then
    echo "❌ Netlify CLI is not installed. Installing..."
    npm install -g netlify-cli
fi

# Navigate to frontend directory
cd frontend

# Check if build directory exists, if not build the project
if [ ! -d "build" ]; then
    echo "📦 Building the project..."
    npm run build
fi

# Deploy to Netlify
echo "🌐 Deploying to Netlify..."
netlify deploy --prod

echo "✅ Deployment complete!"
echo "🔗 Your site is now live on Netlify!"
echo ""
echo "📝 Next steps:"
echo "1. Set environment variables in Netlify dashboard"
echo "2. Update CORS settings in your backend"
echo "3. Test your deployment"
echo ""
echo "📖 See DEPLOYMENT.md for detailed instructions"
