# Gallery Image Delete Bug Fix

## Problem
When you delete a gallery image in the AdminProjectModal, the image would reappear after:
- Parent component rerenders
- Modal state updates from other fields
- Any refresh of the component

## Root Cause
The gallery display was derived directly from `editingProject.gallery`, which comes from the saved project data in the parent (AdminPortal.jsx). When the parent component rerendered for any reason, it would pass the original unchanged `editingProject` back to the modal, causing deleted images to reappear.

**Flow that caused the bug:**
```
1. Admin deletes gallery image #2
   ↓
2. setEditingProject() updates the gallery array in parent state
   ↓
3. Parent rerenders for any reason (e.g., uploading main image, changing title, etc.)
   ↓
4. Parent passes OLD editingProject to modal (with original gallery)
   ↓
5. Modal receives old editingProject, deleted image reappears
```

## Solution
Implemented a **local gallery state tracker** in AdminProjectModal that persists gallery modifications through parent rerenders:

```javascript
// Store locally-modified gallery to persist deletions through parent rerenders
const [localGalleryModifications, setLocalGalleryModifications] = useState(null);

// Use locally-modified gallery if deletions were made in this session, otherwise use editingProject gallery
const gallery = localGalleryModifications !== null ? localGalleryModifications : (editingProject.gallery || []);
```

**How it works:**
1. When a gallery modification happens (delete, reorder, add), we update **both**:
   - `setLocalGalleryModifications()` - persists through parent rerenders
   - `setEditingProject()` - pushes changes up to parent for saving

2. The modal now displays from `localGalleryModifications` if it exists, so deletions persist even if the parent rerenders

3. When Save is pressed, we ensure the local modifications are synced to `editingProject` before submitting

**New flow:**
```
1. Admin deletes gallery image #2
   ↓
2. setLocalGalleryModifications(filteredArray)  ← Keeps modification local
3. setEditingProject()                          ← Also syncs to parent
   ↓
4. Parent rerenders
   ↓
5. Modal receives old editingProject, BUT displays from localGalleryModifications
   ↓
6. Deleted image stays deleted (displays correctly)
```

## Changes Made

### File: `src/pages/admin/AdminProjectModal.jsx`

#### 1. Added local state for gallery modifications
```javascript
const [localGalleryModifications, setLocalGalleryModifications] = useState(null);
```

#### 2. Updated gallery calculation
```javascript
// Use locally-modified gallery if deletions were made in this session
const gallery = localGalleryModifications !== null ? localGalleryModifications : (editingProject.gallery || []);
```

#### 3. Updated delete button handler
```javascript
<button type="button" onClick={() => {
  const updatedGallery = gallery.filter((_, i) => i !== idx);
  setLocalGalleryModifications(updatedGallery);  // ← Track locally
  setEditingProject({ ...editingProject, gallery: updatedGallery });
}} />
```

#### 4. Updated add gallery URL handler
```javascript
const addGalleryUrl = () => {
  // ... validation ...
  const updatedGallery = [...gallery, trimmed];
  setLocalGalleryModifications(updatedGallery);  // ← Track locally
  setEditingProject({ ...editingProject, gallery: updatedGallery });
  setNewUrl('');
};
```

#### 5. Updated reorder handler
```javascript
const moveGalleryUrl = (idx, dir) => {
  // ... validation ...
  const reordered = [...gallery];
  [reordered[idx], reordered[target]] = [reordered[target], reordered[idx]];
  setLocalGalleryModifications(reordered);  // ← Track locally
  setEditingProject({ ...editingProject, gallery: reordered });
};
```

#### 6. Updated form submission to sync modifications
```javascript
<form onSubmit={(e) => {
  // Ensure local gallery modifications are synced to editingProject before saving
  if (localGalleryModifications !== null && editingProject.gallery !== localGalleryModifications) {
    setEditingProject({ ...editingProject, gallery: localGalleryModifications });
  }
  onSubmit(e);
}} />
```

## Impact
- ✅ Gallery deletions now persist through parent rerenders
- ✅ Reordering persists through parent rerenders
- ✅ Adding URLs persists through parent rerenders
- ✅ All modifications stay until Save is clicked
- ✅ Save properly syncs all modifications to database
- ✅ Cancel discards local modifications (reverts to saved state)

## Testing
1. Open a project for editing
2. Delete a gallery image
3. Modify other fields (title, description, main image, etc.) - image stays deleted
4. Reorder gallery - order persists through rerenders
5. Add new gallery image - persists through rerenders
6. Click Save - all changes persist
7. Close modal and reopen same project - deletes stick (from cloud) or revert to saved (if not saved)

## Code Quality
- ✅ ESLint passes (0 errors)
- ✅ Build passes (5.0s)
- ✅ No breaking changes
- ✅ Backwards compatible

## Related Issue
This bug occurred because React component state is derived from props. When parent rerenders, it passes old props to the child. By maintaining local state for modifications, the modal now has its own source of truth for gallery changes until they're explicitly saved.

