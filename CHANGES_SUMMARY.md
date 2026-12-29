# Admin Authentication Changes Summary

## What Changed

✅ **Removed anonymous authentication** - The app no longer uses `signInAnonymously()`  
✅ **Added email/password authentication** - Admin must log in with credentials  
✅ **Added session persistence** - Auth state persists across page refreshes  
✅ **Added auth state listener** - Detects when session expires  
✅ **Improved error messages** - Clear feedback when authentication fails  

## Files Modified

### `src/services/firebaseService.js`
- Removed `signInAnonymously` import
- Added `onAuthStateChanged`, `setPersistence`, `browserSessionPersistence` imports
- Updated `ensureFirebaseAuth()` to check for non-anonymous users only
- Added session persistence configuration in Firebase initialization
- Updated `uploadImage()` to validate authentication before upload
- Added new export: `onAdminAuthStateChanged()` for monitoring auth state

### `src/pages/AdminPortal.jsx`
- Added `onAdminAuthStateChanged` import
- Added auth state listener to detect session expiry
- Already had proper login via `loginAdminUser(email, password)`

## Firebase Console Setup Required

**You MUST complete these steps in Firebase Console:**

1. **Enable Email/Password Authentication**
   - Go to Firebase Console → Authentication → Sign-in method
   - Enable Email/Password provider

2. **Create Admin User**
   - Go to Authentication → Users → Add User
   - Email: `birukesayas911@gmail.com` (or update `storage.rules`)
   - Password: Choose a secure password

3. **Verify Storage Rules** (already configured)
   ```javascript
   function isAdmin() {
     return request.auth != null
       && request.auth.token.firebase.sign_in_provider != 'anonymous'
       && request.auth.token.email in ['birukesayas911@gmail.com'];
   }
   ```

## How to Test

1. **Start dev server:**
   ```bash
   npm run dev
   ```

2. **Navigate to admin portal:**
   ```
   http://localhost:5173/?key=<VITE_ADMIN_ACCESS_KEY>#admin
   ```

3. **Log in with admin credentials:**
   - Email: `birukesayas911@gmail.com`
   - Password: (the one you set in Firebase Console)

4. **Try uploading an image:**
   - Go to Projects tab
   - Create or edit a project
   - Upload an image
   - Should see "Successfully saved" (without "locally only")

## Expected Behavior

### Before Login
- Cannot upload to cloud storage
- Gets "Authentication required for cloud uploads" in console
- Falls back to localStorage

### After Login
- ✅ Can upload to Firebase Cloud Storage
- ✅ Images get public URLs (not data URLs)
- ✅ Success message shows without "locally only" warning
- ✅ Session persists on page refresh
- ✅ Auto-logout if session expires

## Troubleshooting

### Still seeing "SAVED LOCALLY ONLY"?
Check browser console (F12) for specific errors:
- "No authenticated user" → Need to log in
- "User does not have permission" → Email doesn't match storage.rules
- "Authentication required" → Session expired, log in again

### Session expires immediately?
- Clear browser cache
- Verify Firebase Auth is enabled
- Check that email/password provider is active

## Next Steps

1. ✅ Complete Firebase Console setup (steps above)
2. ✅ Create admin user account
3. ✅ Test login and image upload
4. Update `storage.rules` if using different admin email
5. Deploy storage rules: `firebase deploy --only storage`

---

**Security Notes:**
- Anonymous auth completely removed from upload path
- Storage rules verify both auth AND admin email
- Session-only persistence (doesn't survive browser restart)
- All operations require authenticated admin
