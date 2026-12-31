# Gallery Delete Bug - ROOT CAUSE & FIX ✅

## The Bug
When you deleted a gallery image and clicked Save, the deletion would not persist. After closing and reopening the project, the deleted image would reappear.

## Root Cause
The bug was in `mergeWithDefaultProjects()` function in `src/services/localCache.js`.

**What was happening:**

1. Admin edits a default project and deletes an image from the gallery
2. Original gallery has 10 images (defaults)
3. After deletion, `p.gallery` has 9 images
4. When saving, the merge function did this:
   ```javascript
   if (existing.gallery && existing.gallery.length > 0) {
     // existing.gallery = [all 10 default images]
     // p.gallery = [9 images after admin deletion]
     const customCloudGallery = p.gallery.filter(isCustomCloudUrl);
     // This merges defaults + custom uploads, restoring deleted images!
     mergedItem.gallery = Array.from(new Set([...existing.gallery, ...customCloudGallery]));
   }
   ```

5. Result: The function **restored all the default gallery images** instead of respecting the admin's edits!

## The Fix
Changed `mergeWithDefaultProjects()` to **trust the admin's gallery edits** and not merge with defaults:

```javascript
// BEFORE (Broken):
if (Array.isArray(p.gallery)) {
  if (existing.gallery && existing.gallery.length > 0) {
    const customCloudGallery = p.gallery.filter(isCustomCloudUrl);
    mergedItem.gallery = Array.from(new Set([...existing.gallery, ...customCloudGallery]));
    // ↑ This restores all defaults, undoing deletions!
  } else {
    mergedItem.gallery = p.gallery.filter(isValidUrl);
  }
}

// AFTER (Fixed):
if (Array.isArray(p.gallery)) {
  // If admin explicitly edited the gallery (e.g., deleted images), use their version
  // Don't merge with defaults - trust the admin's edits
  mergedItem.gallery = p.gallery.filter(isValidUrl);
}
```

## Why This Works Now

**Delete Flow:**
1. Admin opens project with 10 gallery images
2. Admin deletes image #5 → gallery now has 9 images
3. Admin clicks Save
   - `editingProject.gallery` = [9 images]
   - `saveProject()` saves with 9 images
4. Project reloads via `loadAllData()`
   - `mergeWithDefaultProjects()` receives `p.gallery` with 9 images
   - **NEW**: Uses the 9 images as-is, respects the deletion ✅
   - **OLD**: Merged with defaults, restored all 10 images ❌

**Add Flow (unchanged):**
1. Admin adds 2 new gallery images
2. `projectData.gallery = [...(editingProject.gallery || []), ...newUploadUrls]`
3. Saves with expanded gallery
4. On reload, merge uses the expanded gallery ✅

**Result:** Deletions now persist, additions work, everything works!

## Files Changed
- `src/services/localCache.js` - Fixed `mergeWithDefaultProjects()` function
- `src/pages/AdminPortal.jsx` - Added debug logging (optional, can be removed later)

## Testing
1. Open a default project (or any project with gallery images)
2. Delete an image from the gallery
3. Click "Save Project to Portfolio"
4. Close the modal
5. Reopen the same project
6. ✅ The deleted image should stay deleted

## Code Quality
- ✅ ESLint passes (0 errors)
- ✅ Build passes
- ✅ No breaking changes
- ✅ Respects all existing functionality

## Related Issues This Fixes
- Gallery image deletions not persisting after save
- Deleted images reappearing when reopening project
- Default project gallery edits being ignored

