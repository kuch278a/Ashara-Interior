# Admin Authentication Setup Guide

## Overview

The Ashara Interiors admin portal now uses **email/password authentication** instead of anonymous authentication. This ensures only authorized administrators can upload images and manage content.

## Firebase Console Setup

### 1. Enable Email/Password Authentication

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **ashara-interiors**
3. Navigate to **Authentication** → **Sign-in method**
4. Click **Email/Password**
5. Enable the **Email/Password** provider
6. Click **Save**

### 2. Create Admin User

1. Still in **Authentication**, go to the **Users** tab
2. Click **Add User**
3. Enter:
   - **Email**: `birukesayas911@gmail.com` (or your preferred admin email)
   - **Password**: Choose a strong password (you'll use this to log in)
4. Click **Add User**

> **Important**: The email you create here must match the email in `storage.rules` (line 15)

### 3. Verify Storage Rules

Your `storage.rules` file should already have this admin email configured:

```javascript
function isAdmin() {
  return request.auth != null
    && request.auth.token.firebase.sign_in_provider != 'anonymous'
    && request.auth.token.email in ['birukesayas911@gmail.com'];
}
```

If you used a different email in step 2, update line 15 of `storage.rules` to match.

### 4. Deploy Storage Rules (if modified)

If you changed the storage rules, deploy them:

```bash
firebase deploy --only storage
```

## How to Use

### Logging into Admin Portal

1. Navigate to: `http://localhost:5173/?key=<VITE_ADMIN_ACCESS_KEY>#admin`
2. Enter your admin credentials:
   - **Email**: `birukesayas911@gmail.com`
   - **Password**: The password you set in Firebase Console
3. Click **UNLOCK ATELIER PORTAL**

### Uploading Images

Once logged in:

1. Go to **Projects** tab
2. Click **+ CURATE NEW PROJECT** or edit existing project
3. Upload images using:
   - **Main Image**: Drag & drop or click to browse (supports JPG, PNG, WEBP, GIF, HEIC)
   - **Gallery Images**: Upload multiple files or paste URLs
4. Click **SAVE PROJECT TO PORTFOLIO**

Images will now upload to Firebase Cloud Storage instead of saving locally only.

## Troubleshooting

### "SAVED LOCALLY ONLY — CLOUD UNAVAILABLE"

This means you're not properly authenticated. Check:

1. ✅ Email/Password auth is enabled in Firebase Console
2. ✅ Admin user exists in Firebase Authentication > Users
3. ✅ You logged in with correct email/password
4. ✅ The email in `storage.rules` matches your admin email
5. ✅ Storage rules are deployed

### Session Expires After Page Refresh

The authentication uses **session persistence** - it should persist during page refreshes within the same browser session. If you see "Session expired":

1. Close all tabs with the admin portal
2. Clear browser cache (Ctrl+Shift+Delete)
3. Log in again

### Still Getting Local Storage Only

Check the browser console (F12) for errors. Common issues:

- **"No authenticated user"** → You need to log in via the admin portal
- **"Firebase Storage: User does not have permission"** → Check storage.rules email matches
- **"Authentication required for cloud uploads"** → Session expired, log in again

## Security Notes

- Never commit Firebase credentials or admin passwords to Git
- The `.env` file is gitignored and contains Firebase config only
- Admin passwords are managed in Firebase Console, not in code
- Storage rules verify both authentication AND specific admin email
- Anonymous users can read but cannot upload

## Changes Made

### Before (Anonymous Auth)
- Used `signInAnonymously()` for all operations
- Storage rules allowed anonymous uploads (security risk)
- No authentication check before uploads

### After (Email/Password Auth)
- Requires email/password login via admin portal
- Storage rules verify non-anonymous admin email
- Session persists across page refreshes
- Auth state listener detects session expiry
- Clear error messages when authentication fails

---

**Questions?** Check Firebase Console logs or browser console for detailed error messages.
