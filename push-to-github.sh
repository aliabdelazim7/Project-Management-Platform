#!/bin/bash

echo "🚀 Pushing Project to GitHub..."

echo ""
echo "📋 Follow these steps:"
echo ""
echo "1. Go to https://github.com"
echo "2. Sign in to your account"
echo "3. Click the '+' icon and select 'New repository'"
echo "4. Name it: project-management-platform"
echo "5. Make it Public or Private (your choice)"
echo "6. DO NOT initialize with README, .gitignore, or license"
echo "7. Click 'Create repository'"
echo ""
echo "After creating the repository, GitHub will show you commands."
echo "Copy the commands and run them here."
echo ""
echo "The commands will look like this:"
echo "git remote add origin https://github.com/YOUR_USERNAME/project-management-platform.git"
echo "git branch -M main"
echo "git push -u origin main"
echo ""
echo "Replace YOUR_USERNAME with your actual GitHub username!"
echo ""
read -p "Press Enter to continue..."

echo ""
echo "🔗 Now let's add the remote origin..."
read -p "Enter your GitHub repository URL (e.g., https://github.com/username/project-management-platform.git): " GITHUB_URL

git remote add origin "$GITHUB_URL"
git branch -M main
git push -u origin main

echo ""
echo "✅ Success! Your project is now on GitHub!"
echo "🔗 Visit your repository to verify the upload"
echo ""
echo "📝 Next steps:"
echo "1. Deploy your backend to Heroku/Railway/Render"
echo "2. Connect your GitHub repo to Netlify"
echo "3. Set environment variables"
echo "4. Test your live application"
echo ""
echo "📖 See GITHUB-SETUP.md for detailed instructions"
