# Local Testing Guide

## Option 1: Simple Local Testing (Without Server Features)

This method lets you test the UI and basic functionality, but the cross-browser timer won't work since there's no backend.

### What You Need:
- A web browser (Chrome, Firefox, Safari, etc.)
- The project files on your computer

### Steps:

1. **Download/Extract Files**
   - Make sure all files are in one folder
   - Keep the `api` folder structure intact

2. **Open in Browser**
   - Right-click `index.html`
   - Choose "Open with" → Your browser (Chrome/Firefox/Safari)
   - OR just drag `index.html` into your browser window

3. **Test Basic Features**
   - ✅ UI and styling work
   - ✅ Form inputs work
   - ✅ Navigation between steps works
   - ✅ Timer countdown displays (but uses localStorage only)
   - ❌ Cross-browser sync won't work (no server)
   - ❌ API calls will fail (shows in browser console)

4. **Test Admin Panel**
   - Open `admin.html` in browser
   - Login with password: `vel2025`
   - You can see localStorage data
   - But won't sync across browsers

### What Works Locally (File-Based):
- ✅ All UI elements
- ✅ Form validation
- ✅ Timer display
- ✅ Admin panel
- ✅ Data saves in browser localStorage
- ❌ Cross-browser timer sync (needs server)

---

## Option 2: Full Local Testing with Vercel Dev Server

This method runs a local Vercel server so you can test EVERYTHING including the cross-browser timer.

### What You Need:
- Node.js installed (download from https://nodejs.org - get the LTS version)
- Terminal/Command Prompt
- The project files

### Steps:

#### Step 1: Install Node.js

1. Go to https://nodejs.org
2. Download the **LTS version** (e.g., v20.x.x)
3. Install it (default settings are fine)
4. Verify installation:
   ```bash
   node --version
   npm --version
   ```
   (Both should show version numbers)

#### Step 2: Navigate to Project Folder

**Windows:**
```bash
cd C:\path\to\your\project
```

**Mac/Linux:**
```bash
cd /path/to/your/project
```

Or use VS Code:
- Open VS Code
- File → Open Folder → Select your project
- View → Terminal

#### Step 3: Install Vercel CLI

```bash
npm install -g vercel
```

Wait for installation to complete (~30 seconds)

#### Step 4: Start Local Server

```bash
vercel dev
```

**First Time Setup:**
- It will ask: "Set up and develop?"  → Type `y` and press Enter
- "Which scope?" → Press Enter (default)
- "Link to existing project?" → Type `n` and press Enter
- "What's your project name?" → Press Enter (default)
- "In which directory is your code?" → Press Enter (default `.`)
- "Want to override settings?" → Type `n` and press Enter

**Server Starting:**
- You'll see: "Ready! Available at http://localhost:3000"
- The server is now running! 🎉

#### Step 5: Test Your Application

1. **Open in Browser:**
   - Go to `http://localhost:3000`
   - You should see your main page

2. **Test Cross-Browser Timer:**
   - Open `http://localhost:3000` in Chrome
   - Complete the flow until timer starts
   - Open `http://localhost:3000` in Firefox (same URL)
   - ✅ Both should show the same timer!

3. **Test Admin Panel:**
   - Go to `http://localhost:3000/admin.html`
   - Login and check data

4. **Test API:**
   - Open browser console (F12)
   - Network tab should show successful API calls to `/api/timer`
   - No errors should appear

### What Works with Vercel Dev:
- ✅ Everything works exactly like production
- ✅ Cross-browser timer sync
- ✅ API endpoints work
- ✅ KV database emulation (temporary local storage)
- ✅ Real-time testing

### Stop the Server:
- Press `Ctrl + C` in the terminal
- Type `y` to confirm

---

## Option 3: Quick Testing with Python (Simple Server)

If you just want to test without API features:

### If You Have Python Installed:

**Python 3:**
```bash
python -m http.server 8000
```

**Python 2:**
```bash
python -m SimpleHTTPServer 8000
```

Then open: `http://localhost:8000`

**Note:** API calls won't work, but UI will display properly.

---

## Recommended Testing Workflow

### For Quick UI Testing:
→ **Use Option 1** (just open HTML files)

### For Full Feature Testing Before Deploy:
→ **Use Option 2** (Vercel Dev Server)

### Testing Checklist:

Before deploying to production, test these locally:

**Basic Functionality:**
- [ ] Name input works
- [ ] Sender name input works
- [ ] "Vel" detection works correctly
- [ ] "Yes" answer shows story page
- [ ] "No" answer shows other page
- [ ] Timer displays correctly
- [ ] Timer counts down

**Cross-Browser (Only with Vercel Dev):**
- [ ] Open in Chrome → start timer
- [ ] Open same URL in Firefox → shows same timer
- [ ] Close both browsers
- [ ] Wait 2 minutes
- [ ] Reopen → timer has progressed

**Admin Panel:**
- [ ] Login works with password
- [ ] User responses display
- [ ] Story upload works
- [ ] Story preview works
- [ ] Data export works
- [ ] Reset functions work

**UI/UX:**
- [ ] Responsive on mobile (resize browser)
- [ ] All buttons clickable
- [ ] No console errors (F12 → Console tab)
- [ ] Smooth animations
- [ ] Text readable

---

## Troubleshooting Local Testing

### Problem: "vercel: command not found"
**Solution:**
```bash
npm install -g vercel
```
Make sure Node.js is installed first

### Problem: Port 3000 already in use
**Solution:**
Kill the process or use different port:
```bash
vercel dev --listen 3001
```

### Problem: API returns 404
**Solution:**
- Make sure `api/timer.js` exists
- Make sure you're using `vercel dev` (not just opening HTML)
- Check `vercel.json` is in root directory

### Problem: Changes not showing
**Solution:**
- Hard refresh: `Ctrl + Shift + R` (Windows) or `Cmd + Shift + R` (Mac)
- Or stop server (`Ctrl + C`) and restart `vercel dev`

### Problem: KV database errors locally
**Solution:**
- Vercel dev uses mock storage (temporary)
- Data won't persist after stopping server
- This is normal - deploy to Vercel for real KV database

---

## Which Method Should You Use?

| Testing Need | Method | Time | Completeness |
|-------------|--------|------|--------------|
| Quick UI check | Option 1 (Open HTML) | 10 seconds | 60% |
| Basic functionality | Option 3 (Python) | 1 minute | 70% |
| **Full testing** | **Option 2 (Vercel Dev)** | **5 minutes** | **100%** |

**Recommendation:** Use **Option 2 (Vercel Dev)** before deploying to production. It's worth the setup time because you'll catch all bugs before going live.

---

## After Local Testing

Once everything works locally:

1. **Push to GitHub**
2. **Deploy to Vercel** (follow DEPLOYMENT.md)
3. **Set up KV database** on Vercel
4. **Test again on production URL**

The production version will work exactly like your local `vercel dev` version!
