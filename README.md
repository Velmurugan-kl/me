# Vel Timer Project - GitHub to Vercel Deployment

## Quick Start - Deploy from GitHub to Vercel

### Step 1: Push to GitHub

1. Create a new repository on GitHub
2. Upload all these files to your repository (you can drag and drop in GitHub web interface)
3. Make sure all files are in the root directory:
   ```
   ├── index.html
   ├── script.js
   ├── style.css
   ├── admin.html
   ├── admin-script.js
   ├── admin-style.css
   ├── api/
   │   └── timer.js
   ├── package.json
   ├── vercel.json
   └── .gitignore
   ```

### Step 2: Deploy to Vercel from GitHub

1. Go to [Vercel](https://vercel.com)
2. Click **"Add New"** → **"Project"**
3. Click **"Import Git Repository"**
4. Select your GitHub repository
5. Click **"Deploy"** (no need to change any settings)

### Step 3: Set Up KV Database

1. After deployment, go to your Vercel project dashboard
2. Click on **"Storage"** tab
3. Click **"Create Database"**
4. Select **"KV"** (Redis-compatible storage)
5. Name it (e.g., "vel-timer-db")
6. Click **"Create"**
7. Click **"Connect to Project"**
8. Select your deployed project
9. Click **"Connect"**

### Step 4: Redeploy

1. Go to **"Deployments"** tab
2. Click the three dots on the latest deployment
3. Click **"Redeploy"**
4. Your site is now live with cross-browser timer support!

## How the Cross-Browser Timer Works

- **Timer starts**: Saved to Vercel KV database with exact timestamp
- **Different browser opens**: Fetches timer state from server
- **Timer continues**: Server calculates elapsed time from start timestamp
- **Works everywhere**: Same timer across all browsers and devices

## Important Configuration

### Change Timer Duration (Currently 2 minutes for testing)

Edit `script.js` line 167:
```javascript
// Change this:
const DURATION = 2 * 60;

// To this (for 3 days):
const DURATION = 3 * 24 * 60 * 60;
```

### Change Admin Password

Edit `admin-script.js` line 2:
```javascript
const ADMIN_PASSWORD = "vel2025"; // Change this!
```

## Testing Cross-Browser Functionality

1. Deploy to Vercel
2. Open your site in Chrome
3. Complete the flow → start timer
4. Open same URL in Firefox/Safari
5. Timer should show same countdown ✅
6. Close all browsers, wait 5 minutes
7. Open again → timer has progressed ✅

## File Structure Explanation

- **index.html, script.js, style.css** - Main user interface
- **admin.html, admin-script.js, admin-style.css** - Admin panel
- **api/timer.js** - Serverless function (handles timer storage)
- **package.json** - Dependencies for Vercel
- **vercel.json** - Vercel configuration

## Troubleshooting

**Problem: Timer resets when opening in different browser**
- Solution: Make sure KV database is connected to your project

**Problem: "Internal Server Error"**
- Solution: Check if KV database is properly linked (Step 3)

**Problem: Changes not reflecting**
- Solution: Redeploy the project after making changes

## GitHub Update Workflow

When you make changes:

1. Edit files in your GitHub repository (directly on GitHub or push from local)
2. Vercel will automatically redeploy
3. Check the "Deployments" tab to see build status

## Admin Panel Access

- URL: `https://your-vercel-url.vercel.app/admin.html`
- Default password: `vel2025` (change this!)

## What's Different from Before

**Before**: Timer stored only in browser localStorage
- ❌ Different browsers = different timers
- ❌ Timer reset when changing browsers

**Now**: Timer stored on Vercel server
- ✅ Same timer across all browsers
- ✅ Timer continues in background
- ✅ Works on any device

## Notes

- The timer is now **global** - there's only ONE timer for the entire site
- All users see the same timer countdown
- Admin panel shows real-time data synced from server
- Story content is still stored locally in admin's browser (upload via admin panel)

---

**That's it!** Just push to GitHub and deploy to Vercel. The cross-browser timer will work automatically once you connect the KV database.
