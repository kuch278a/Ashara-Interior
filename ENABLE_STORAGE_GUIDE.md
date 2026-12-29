# Firebase Storage Setup Guide

## You MUST enable Firebase Storage manually in the console

Firebase Storage is still not enabled on your project. Here's exactly what to do:

---

## Method 1: Firebase Console (Easiest)

1. **Open this link in your browser:**
   ```
   https://console.firebase.google.com/project/ashara-interiors/storage
   ```

2. **What you should see:**
   - Look for a **blue button** that says **"Get Started"**
   - OR a message like "Set up Cloud Storage"
   - OR tabs at the top (Files, Rules, Usage) - if you see tabs, Storage is already enabled!

3. **Click "Get Started"** and follow the prompts:
   - Click "Next" (accept default security rules)
   - Choose a location (any region is fine - try `us-central1` or your nearest)
   - Click "Done"

---

## Method 2: Google Cloud Console

If the Firebase Console doesn't show "Get Started":

1. **Open this link:**
   ```
   https://console.cloud.google.com/apis/library/firebasestorage.googleapis.com?project=ashara-interiors
   ```

2. **Click "ENABLE"** (this is FREE - don't worry about billing)

3. **Then go to:**
   ```
   https://console.cloud.google.com/storage/browser?project=ashara-interiors
   ```

4. **Click "CREATE BUCKET"** (if needed) with:
   - Name: `ashara-interiors.firebasestorage.app`
   - Location: Any region (try `us-central1`)
   - Storage class: Standard
   - Access control: Fine-grained
   - Click "CREATE"

---

## After Storage is Enabled

Run this command in your terminal:

```bash
cd "c:\Users\TEMP.DESKTOP-J7S67VO.002\Documents\Ashara-Interior"
firebase deploy --only storage:rules
```

If it succeeds, you'll see:
```
✓ storage: released rules storage.rules
✓ Deploy complete!
```

---

## Then Test Your App

1. Start dev server: `npm run dev`
2. Go to: `http://localhost:5173/?key=<VITE_ADMIN_ACCESS_KEY>#admin`
3. Sign in with:
   - Email: `birukesayas911@gmail.com`
   - Password: (your password)
4. Try saving a project with an image

---

## Why This is Required

Firebase Storage must be manually enabled in the console before the CLI or SDK can use it. This is a one-time setup step that cannot be automated via code.

**You are on the FREE tier** - this won't cost you anything. Firebase gives you:
- 5GB storage (free)
- 1GB/day bandwidth (free)
- No credit card required unless you upgrade

---

## Need Help?

If you're stuck:
1. Take a screenshot of what you see at the Firebase Storage URL
2. Describe if you see any buttons or error messages
3. Let me know and I'll guide you through the exact steps
