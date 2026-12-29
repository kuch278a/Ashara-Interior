# Firebase Console Setup - Step by Step

## 🎯 Goal
Enable email/password authentication so you can upload images to Firebase Cloud Storage from the admin portal.

---

## Step 1: Enable Email/Password Authentication

1. Go to **[Firebase Console](https://console.firebase.google.com/)**
2. Click on your project: **ashara-interiors**
3. In the left sidebar, click **Authentication** (🔐 icon)
4. Click the **Sign-in method** tab at the top
5. Find **Email/Password** in the list of providers
6. Click on **Email/Password**
7. Toggle **Enable** to ON
8. Click **Save**

**✅ Success indicator:** You should see "Email/Password" with a green "Enabled" badge

---

## Step 2: Create Your Admin User Account

1. Still in **Authentication**, click the **Users** tab
2. Click the **Add User** button (top right)
3. Fill in the form:
   - **Email:** `birukesayas911@gmail.com`
     - ⚠️ This MUST match the email in your `storage.rules` file (line 15)
   - **Password:** Choose a strong password
     - 🔒 You'll use this to log into the admin portal
     - Write it down securely!
4. Click **Add User**

**✅ Success indicator:** You should see the new user in the Users table with a UID

---

## Step 3: Verify Your Storage Rules (Optional)

Your `storage.rules` file should already have this configuration:

```javascript
function isAdmin() {
  return request.auth != null
    && request.auth.token.firebase.sign_in_provider != 'anonymous'
    && request.auth.token.email in ['birukesayas911@gmail.com'];
}
```

**If you used a different email** in Step 2, you need to update line 15:

1. Open `storage.rules` in your code editor
2. Find line 15: `&& request.auth.token.email in ['birukesayas911@gmail.com'];`
3. Replace `birukesayas911@gmail.com` with your admin email
4. Save the file
5. Deploy the updated rules:
   ```bash
   firebase deploy --only storage
   ```

---

## Step 4: Test Your Setup

### 4.1 Start the Dev Server
```bash
npm run dev
```

### 4.2 Navigate to Admin Portal
Open your browser to:
```
http://localhost:5173/?key=<VITE_ADMIN_ACCESS_KEY>#admin
```

### 4.3 Log In
- **Email:** `birukesayas911@gmail.com` (or the email you created)
- **Password:** The password you set in Firebase Console
- Click **UNLOCK ATELIER PORTAL**

**✅ Success:** You should see the admin dashboard

### 4.4 Test Image Upload
1. Click the **Projects** tab
2. Click **+ CURATE NEW PROJECT**
3. Fill in the required fields:
   - Project Title
   - Category
   - Description
4. Upload an image (drag & drop or click upload area)
5. Click **SAVE PROJECT TO PORTFOLIO**

**✅ Success indicator:** 
- You should see: `"PROJECT [NAME] SAVED SUCCESSFULLY"`
- WITHOUT the message: `"(SAVED LOCALLY ONLY — CLOUD UNAVAILABLE)"`

---

## Troubleshooting

### ❌ "SAVED LOCALLY ONLY — CLOUD UNAVAILABLE"

**Problem:** Authentication failed, images saved to browser only

**Solutions:**

1. **Check you're logged in**
   - Look for "Studio Director" at top right of admin portal
   - If not visible, log out and log in again

2. **Verify Email/Password is enabled**
   - Firebase Console → Authentication → Sign-in method
   - Email/Password should show "Enabled"

3. **Verify admin user exists**
   - Firebase Console → Authentication → Users
   - Should see your email in the list

4. **Check storage rules email matches**
   - Open `storage.rules`
   - Line 15 email should match your login email
   - If changed, deploy: `firebase deploy --only storage`

5. **Clear browser cache**
   - Press Ctrl+Shift+Delete
   - Clear cookies and cached data
   - Restart browser and log in again

### ❌ "Invalid director credentials" on login

**Problem:** Email or password incorrect

**Solutions:**

1. **Verify email is correct**
   - Firebase Console → Authentication → Users
   - Copy the exact email from the list

2. **Reset password if forgotten**
   - Firebase Console → Authentication → Users
   - Click the user's row
   - Click "Reset password" button (top right)
   - Follow email instructions

3. **Check typos**
   - Email is case-sensitive
   - No extra spaces before/after
   - Password is case-sensitive

### ❌ Console error: "No authenticated user"

**Problem:** Session expired or not logged in

**Solutions:**

1. Log out and log in again
2. Check browser console (F12) for more details
3. Verify auth state persistence is working:
   - Open browser DevTools → Application → Session Storage
   - Should see `ashara_admin_auth` with your email

---

## Security Checklist

✅ Email/Password authentication enabled  
✅ Admin user created with secure password  
✅ Storage rules verify non-anonymous auth  
✅ Storage rules check specific admin email  
✅ `.env` file is gitignored (never commit credentials)  
✅ Firebase config uses environment variables only  

---

## What Changed vs Before

| Before (Anonymous Auth) | After (Email/Password Auth) |
|------------------------|----------------------------|
| Anyone could upload if they had the URL key | Only authenticated admin can upload |
| Used `signInAnonymously()` | Uses `signInWithEmailAndPassword()` |
| Storage rules allowed anonymous uploads | Storage rules verify admin email |
| No login required | Must log in with email/password |
| Security risk | Secure |

---

## Need Help?

Check these logs:

1. **Browser Console** (F12 → Console)
   - Shows authentication errors
   - Shows storage upload failures

2. **Firebase Console → Authentication → Users**
   - Verify user exists
   - Check "Sign-in Method Used" (should be "Password")
   - Check "Last Sign In" timestamp

3. **Firebase Console → Storage → Files**
   - After successful upload, you should see files under `images/projects/`

---

**🎉 Once complete, you can upload images that are stored in Firebase Cloud Storage with public URLs, accessible from anywhere!**
