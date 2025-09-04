# 🚀 Complete Deployment Guide

This guide will help you deploy your Project Management Platform to GitHub and Netlify.

## 📋 Prerequisites

1. **GitHub Account** - Sign up at [github.com](https://github.com)
2. **Netlify Account** - Sign up at [netlify.com](https://netlify.com)
3. **Backend Deployment** - Your backend should be deployed (Heroku, Railway, etc.)

## 🚀 Step 1: Push to GitHub

### Create GitHub Repository

1. **Go to GitHub.com**
   - Visit [github.com](https://github.com)
   - Sign in to your account

2. **Create New Repository**
   - Click the "+" icon in the top right
   - Select "New repository"

3. **Repository Settings**
   - **Repository name**: `project-management-platform`
   - **Description**: `Full-stack project management and collaboration platform built with Node.js, Express, MongoDB, React, and Tailwind CSS`
   - **Visibility**: Choose Public or Private
   - **Initialize with**: ❌ Don't initialize (we already have files)
   - **Add .gitignore**: ❌ Don't add (we already have one)
   - **Add README**: ❌ Don't add (we already have one)

4. **Click "Create repository"**

### Connect and Push

After creating the repository, use these commands:

```bash
# Add the remote origin (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/project-management-platform.git

# Set the main branch (if needed)
git branch -M main

# Push to GitHub
git push -u origin main
```

### Quick Push Script

You can also use the provided script:
```bash
# Windows
push-to-github.bat

# Linux/Mac
./push-to-github.sh
```

## 🔧 Step 2: Deploy Backend First

Before deploying the frontend, you need to deploy your backend to a platform like:

- **Heroku** (Recommended)
- **Railway**
- **Render**
- **DigitalOcean App Platform**

### Backend Deployment Steps:

1. **Create a `.env` file** in your backend directory with production variables:
   ```env
   NODE_ENV=production
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   JWT_REFRESH_SECRET=your_refresh_secret
   ```

2. **Deploy to Heroku:**
   ```bash
   # Install Heroku CLI
   npm install -g heroku
   
   # Login to Heroku
   heroku login
   
   # Create Heroku app
   heroku create your-app-name
   
   # Add MongoDB addon
   heroku addons:create mongolab
   
   # Deploy
   git add .
   git commit -m "Deploy to Heroku"
   git push heroku main
   ```

3. **Get your backend URL** (e.g., `https://your-app-name.herokuapp.com`)

## 🌐 Step 3: Deploy Frontend to Netlify

### Option A: Deploy via Netlify UI (Recommended)

1. **Push your code to GitHub**

2. **Go to Netlify Dashboard**
   - Visit [app.netlify.com](https://app.netlify.com)
   - Click "New site from Git"

3. **Connect to GitHub**
   - Choose GitHub as your Git provider
   - Select your repository

4. **Configure Build Settings**
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `build`

5. **Set Environment Variables**
   - Go to Site settings → Environment variables
   - Add: `REACT_APP_API_URL` = `https://your-backend-url.herokuapp.com`

6. **Deploy**
   - Click "Deploy site"
   - Wait for build to complete

### Option B: Deploy via Netlify CLI

1. **Install Netlify CLI:**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify:**
   ```bash
   netlify login
   ```

3. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

4. **Deploy:**
   ```bash
   netlify deploy --prod
   ```

## ⚙️ Step 4: Configure Environment Variables

In your Netlify dashboard:

1. Go to **Site settings** → **Environment variables**
2. Add the following variables:

   ```
   REACT_APP_API_URL=https://your-backend-url.herokuapp.com
   ```

## 🔄 Step 5: Update CORS Settings

In your backend, update CORS to allow your Netlify domain:

```javascript
// In backend/server.js
app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://your-netlify-app.netlify.app',
    'https://your-custom-domain.com'
  ],
  credentials: true
}));
```

## 🌍 Step 6: Custom Domain (Optional)

1. **In Netlify Dashboard:**
   - Go to **Domain settings**
   - Click **Add custom domain**
   - Follow the DNS configuration instructions

2. **Update Environment Variables:**
   - Update `REACT_APP_API_URL` if needed

## ✅ Step 7: Test Your Deployment

1. **Test Authentication:**
   - Try logging in with demo credentials
   - Check if API calls work

2. **Test Features:**
   - Create a project
   - Add tasks
   - Test real-time features

## 🔧 Troubleshooting

### Common Issues:

1. **Build Fails:**
   - Check Node.js version in `netlify.toml`
   - Ensure all dependencies are in `package.json`

2. **API Calls Fail:**
   - Verify `REACT_APP_API_URL` is correct
   - Check CORS settings in backend
   - Ensure backend is running

3. **Authentication Issues:**
   - Check JWT tokens
   - Verify backend URL in environment variables

### Environment Variables Reference:

```env
# Frontend (Netlify)
REACT_APP_API_URL=https://your-backend-url.herokuapp.com

# Backend (Heroku/Railway/etc.)
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://your-connection-string
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
```

## 📱 Final URLs

- **Frontend**: `https://your-app-name.netlify.app`
- **Backend**: `https://your-backend-url.herokuapp.com`

## 🎉 Success!

Your Project Management Platform is now live on Netlify! 🚀

---

**Need Help?** Check the [Netlify Documentation](https://docs.netlify.com/) or [Heroku Documentation](https://devcenter.heroku.com/).
