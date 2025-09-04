#!/bin/bash

echo "🚀 Deploying dist folder to Netlify..."

# Check if Netlify CLI is installed
if ! command -v netlify &> /dev/null; then
    echo "❌ Netlify CLI is not installed. Installing..."
    npm install -g netlify-cli
fi

# Navigate to dist directory
cd dist

# Deploy to Netlify
echo "🌐 Deploying to Netlify..."
netlify deploy --prod --dir=.

echo "✅ Deployment complete!"
echo "🔗 Your site is now live on Netlify!"
echo ""
echo "📝 Next steps:"
echo "1. Set environment variables in Netlify dashboard"
echo "2. Update CORS settings in your backend"
echo "3. Test your deployment"
echo ""
echo "📖 See dist/README.md for detailed instructions"
