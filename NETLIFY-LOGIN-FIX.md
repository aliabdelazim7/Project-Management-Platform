# 🔧 Fix Netlify Login Issues

If your login isn't working on Netlify, it's because the frontend is trying to connect to `localhost:5000` but your backend isn't deployed yet.

## 🚨 **The Problem**

- **Frontend**: Deployed on Netlify ✅
- **Backend**: Still running locally on `localhost:5000` ❌
- **Result**: Frontend can't reach the backend → Login fails

## 🔧 **Solution: Deploy Your Backend**

### Step 1: Deploy Backend to Heroku (Recommended)

1. **Install Heroku CLI:**
   ```bash
   npm install -g heroku
   ```

2. **Login to Heroku:**
   ```bash
   heroku login
   ```

3. **Create Heroku App:**
   ```bash
   cd backend
   heroku create your-app-name
   ```

4. **Add MongoDB (Free Tier):**
   ```bash
   heroku addons:create mongolab:sandbox
   ```

5. **Set Environment Variables:**
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set JWT_SECRET=your-secret-key-here
   heroku config:set JWT_REFRESH_SECRET=your-refresh-secret-here
   ```

6. **Deploy:**
   ```bash
   git add .
   git commit -m "Deploy to Heroku"
   git push heroku main
   ```

7. **Get Your Backend URL:**
   ```bash
   heroku info
   ```
   Your URL will be: `https://your-app-name.herokuapp.com`

### Step 2: Update Netlify Environment Variables

1. **Go to Netlify Dashboard**
   - Visit [app.netlify.com](https://app.netlify.com)
   - Select your site

2. **Set Environment Variables:**
   - Go to **Site settings** → **Environment variables**
   - Add: `REACT_APP_API_URL` = `https://your-app-name.herokuapp.com`

3. **Redeploy:**
   - Go to **Deploys** tab
   - Click **Trigger deploy** → **Deploy site**

## 🚀 **Alternative Backend Platforms**

### Railway (Easier than Heroku)

1. **Go to [railway.app](https://railway.app)**
2. **Connect your GitHub repository**
3. **Select the `backend` folder**
4. **Add environment variables:**
   ```
   NODE_ENV=production
   JWT_SECRET=your-secret-key
   JWT_REFRESH_SECRET=your-refresh-secret
   ```
5. **Deploy automatically**

### Render (Free Tier Available)

1. **Go to [render.com](https://render.com)**
2. **Create new Web Service**
3. **Connect your GitHub repository**
4. **Set build command:** `npm install`
5. **Set start command:** `node server.js`
6. **Add environment variables**
7. **Deploy**

## 🔍 **Test Your Deployment**

### 1. Test Backend Health
```bash
curl https://your-app-name.herokuapp.com/api/health
```

### 2. Test Login API
```bash
curl -X POST https://your-app-name.herokuapp.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"demo123"}'
```

### 3. Test Frontend Login
- Go to your Netlify site
- Try logging in with demo credentials
- Check browser console for errors

## 🐛 **Common Issues & Fixes**

### Issue 1: CORS Errors
**Solution:** Update your backend CORS settings:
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

### Issue 2: Environment Variables Not Working
**Solution:** 
1. Check variable name: `REACT_APP_API_URL` (not `API_URL`)
2. Redeploy after setting variables
3. Clear browser cache

### Issue 3: MongoDB Connection Failed
**Solution:**
1. Check MongoDB connection string in Heroku
2. Ensure MongoDB addon is provisioned
3. Check environment variables

## 📋 **Checklist**

- [ ] Backend deployed to Heroku/Railway/Render
- [ ] Backend URL obtained (e.g., `https://your-app.herokuapp.com`)
- [ ] Environment variable set in Netlify: `REACT_APP_API_URL`
- [ ] Netlify site redeployed
- [ ] Backend health check passes
- [ ] Login API test passes
- [ ] Frontend login works

## 🎯 **Demo Credentials**

Use these to test:
- **Email**: `demo@example.com`
- **Password**: `demo123`

## 🆘 **Still Having Issues?**

1. **Check browser console** for error messages
2. **Check Netlify function logs** for backend errors
3. **Verify environment variables** are set correctly
4. **Test backend endpoints** directly
5. **Clear browser cache** and try again

---

**Need Help?** Check the main `DEPLOYMENT.md` file for detailed instructions.
