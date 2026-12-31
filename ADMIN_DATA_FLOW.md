# Admin Portal Data Flow & Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         ADMIN PORTAL (AdminPortal.jsx)                 │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  LOGIN SCREEN (AdminLoginScreen.jsx)                           │  │
│  │  ┌─────────────────────────────────────────────────────────┐   │  │
│  │  │ Email: asharainteriorplc@gmail.com                    │   │  │
│  │  │ Password: [REDACTED] (local validation)              │   │  │
│  │  │ Firebase Auth: Optional (non-blocking)                │   │  │
│  │  └─────────────────────────────────────────────────────────┘   │  │
│  │  ↓                                                              │  │
│  │  Session stored in sessionStorage                             │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                              ↓                                          │
│  ┌────────────────────────────────────────────────────────────────┐   │
│  │  THREE ADMIN TABS                                            │   │
│  ├────────────────────────────────────────────────────────────────┤   │
│  │                                                               │   │
│  │  1. PROJECTS TAB (AdminProjectsTab.jsx)                     │   │
│  │     ├─ List filtered projects with search/category/placement   │   │
│  │     ├─ Click: Edit button → AdminProjectModal opens          │   │
│  │     ├─ Click: Delete button → AdminDeleteConfirm              │   │
│  │     └─ Hover: Quick order input fields (hero#, project#)     │   │
│  │                                                               │   │
│  │  2. LEADS TAB (AdminLeadsTab.jsx)                           │   │
│  │     ├─ Display consultation inquiries                        │   │
│  │     ├─ Mark status: new → contacted → completed             │   │
│  │     └─ Delete lead                                          │   │
│  │                                                               │   │
│  │  3. TESTIMONIALS TAB (AdminTestimonialsTab.jsx)             │   │
│  │     ├─ List client testimonials/reviews                     │   │
│  │     ├─ Edit/Delete testimonial                              │   │
│  │     └─ Feature for home page                                │   │
│  │                                                               │   │
│  └────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Project Upload & Save Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         USER ACTION: Save Project                        │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ↓
                  ┌──────────────────────────────────┐
                  │  handleSaveProject() triggered  │
                  │  (AdminPortal.jsx)              │
                  └──────────────────────────────────┘
                                    │
                   ┌────────────────┼────────────────┐
                   │                │                │
                   ↓                ↓                ↓
        ┌──────────────────┐ ┌────────────────┐ ┌──────────────────┐
        │ Main Image File  │ │ Project Text   │ │ Gallery Files    │
        │                  │ │                │ │                  │
        │ • FileReader     │ │ • title        │ │ • Multiple files │
        │ • Validation     │ │ • category     │ │ • Or URLs        │
        │ • HEIC detect    │ │ • subtitle     │ │ • Reorder array  │
        │ • Compress       │ │ • description  │ │ • Per-file loop  │
        │ • Upload 5-40%   │ │ • orders       │ │ • Upload 40-95%  │
        │ • Fallback data  │ │ • isHero,      │ │ • Fallback URLs  │
        │   URL            │ │   isOurWorks   │ │                  │
        └──────────────────┘ └────────────────┘ └──────────────────┘
                   │                │                │
                   └────────────────┼────────────────┘
                                    │
                   ┌────────────────────────────────┐
                   │  uploadImage() for each file   │
                   │  (firebaseService.js)          │
                   └────────────────────────────────┘
                                    │
                   ┌────────────────┼────────────────┐
                   │                │                │
                   ↓                ↓                ↓
        ┌──────────────────────┐ ┌────────────┐ ┌──────────────────┐
        │ Client Compression   │ │ Firebase   │ │ Fallback Data    │
        │                      │ │ Storage    │ │ URL              │
        │ • compressImage()    │ │            │ │                  │
        │ • 12s timeout        │ │ • Upload   │ │ • FileReader     │
        │ • Partial fails OK   │ │ • Get URL  │ │ • readAsData     │
        │                      │ │ • 70% prog │ │ • Instant        │
        │ → (compressed file)  │ │            │ │                  │
        │   OR data URL        │ │ → Cloud URL│ │ → Data URL       │
        └──────────────────────┘ └────────────┘ └──────────────────┘
                   │                │                │
                   └────────────────┼────────────────┘
                                    │
                        ┌───────────────────────┐
                        │ Collect all URLs in   │
                        │ projectData object    │
                        │ • image               │
                        │ • gallery: [url, ...] │
                        └───────────────────────┘
                                    │
                        ┌───────────────────────────────────┐
                        │ Call saveProject(projectData)     │
                        │ (firebaseService.js)              │
                        └───────────────────────────────────┘
                                    │
                   ┌────────────────┼────────────────┐
                   │                │                │
                   ↓                ↓                ↓
        ┌──────────────────────┐ ┌──────────────┐ ┌──────────────────┐
        │ 1. LOCAL CACHE WRITE │ │ 2. BROADCAST │ │ 3. CLOUD FIRESTORE
        │ (INSTANT - 0ms)      │ │ WINDOW EVENT │ │ (NON-BLOCKING)   │
        │                      │ │              │ │                  │
        │ • getInitial()       │ │ • Custom     │ │ • ensureFirebase │
        │ • Find by ID         │ │   event:     │ │   Auth()         │
        │ • Update or append   │ │   ashara_    │ │ • setDoc() with  │
        │ • writeLocalJson()   │ │   projects_  │ │   merge: true    │
        │ • localStorage.set   │ │   updated    │ │ • 95-100% prog   │
        │   ashara_projects    │ │ • Admin UI   │ │                  │
        │                      │ │   rerenders  │ │ → { success,     │
        │ → { success, id,     │ │   INSTANTLY  │ │   id,            │
        │    isLive: false }   │ │              │ │   isLive: true } │
        │ (before cloud)       │ └──────────────┘ │                  │
        │                      │                  │ OR on timeout/net │
        │                      │                  │ error:           │
        │                      │                  │ { success, id,   │
        │                      │                  │   isLive: false, │
        │                      │                  │   error: "..." } │
        └──────────────────────┘                  └──────────────────┘
                   │                                    │
                   └────────────────┬───────────────────┘
                                    │
                        ┌───────────────────────┐
                        │ handleSaveProject()   │
                        │ completes             │
                        │                       │
                        │ Toast shows:          │
                        │ "Project saved" +     │
                        │ "(cloud) OR (local)"  │
                        └───────────────────────┘
                                    │
                        ┌───────────────────────┐
                        │ AdminProjectsTab      │
                        │ rerenders via:        │
                        │ • Custom event       │
                        │ • filteredProjects   │
                        │   useMemo            │
                        │ • Project card shows │
                        │   new data instantly │
                        └───────────────────────┘
```

---

## Project Upload with Error Recovery

```
┌──────────────────────────────────────┐
│ uploadImage(file, 'projects')        │
└──────────────────────────────────────┘
                 │
     ┌───────────┼───────────┐
     ↓           ↓           ↓
  STEP 1      STEP 2       STEP 3
  COMPRESS   UPLOAD        FALLBACK
     │           │           │
     ↓           ↓           ↓

┌──────────────────────────────────────┐
│ STEP 1: Client-side Compression      │
│                                      │
│ compressImage(file)                 │
│ ├─ Detect format (JPEG/PNG/WebP)    │
│ ├─ Resize if needed                 │
│ ├─ Compress to target size (~100KB) │
│ └─ Return: { file, dataUrl }        │
│                                      │
│ ✓ Passes     → Continue to Upload   │
│ ✗ Fails      → Use original file    │
└──────────────────────────────────────┘
              │
              ↓

┌──────────────────────────────────────┐
│ STEP 2: Firebase Storage Upload      │
│                                      │
│ if (isFirebaseConfigured && storage)│
│   ├─ ensureFirebaseAuth()           │
│   │  └─ Check admin user logged in  │
│   │                                  │
│   ├─ Create storage ref:            │
│   │  images/projects/{timestamp}    │
│   │  _{sanitized_filename}          │
│   │                                  │
│   ├─ uploadBytesResumable()         │
│   │  └─ Listen for progress         │
│   │                                  │
│   ├─ Wrap in 12s timeout            │
│   │  └─ Promise.race() against      │
│   │      timeout rejection          │
│   │                                  │
│   └─ getDownloadURL() on success    │
│                                      │
│ ✓ Success (< 12s)                   │
│   → { success: true,                │
│       url: "https://...",           │
│       isCloud: true }               │
│                                      │
│ ✗ Timeout (≥ 12s)                   │
│   → uploadTask.cancel() + throw     │
│   → Catch block → Fallback          │
│                                      │
│ ✗ No auth / Net error               │
│   → Catch block → Fallback          │
└──────────────────────────────────────┘
              │
              ├─ Success ──→ Return
              │
              └─ Failure ──→
                            │
                            ↓

┌──────────────────────────────────────┐
│ STEP 3: Data URL Fallback            │
│                                      │
│ if (fallbackDataUrl exists)         │
│   → Return:                          │
│     { success: true,                 │
│       url: "data:image/jpeg;...",   │
│       isFallback: true }             │
│                                      │
│ else                                 │
│   → FileReader.readAsDataURL()      │
│   → Return:                          │
│     { success: true,                 │
│       url: "data:image/...",        │
│       isFallback: true }             │
│                                      │
│ ALWAYS succeeds unless:             │
│   • FileReader crashes (rare)       │
│   • Browser storage quota exceeded  │
└──────────────────────────────────────┘
              │
              ↓

┌──────────────────────────────────────┐
│ Result always returned:              │
│                                      │
│ {                                    │
│   success: true/false,              │
│   url: "cloud URL or data URL",     │
│   isCloud: true/false,              │
│   isFallback: true/false,           │
│   error?: "reason"                  │
│ }                                    │
└──────────────────────────────────────┘
```

---

## Project Delete with Backup Flow

```
┌─────────────────────────────────────────────────────┐
│          USER ACTION: Click Delete Button            │
└─────────────────────────────────────────────────────┘
                        │
                        ↓
        ┌──────────────────────────────┐
        │ AdminDeleteConfirm dialog    │
        │ shows "Are you sure?"        │
        └──────────────────────────────┘
                        │
                 ┌──────┴──────┐
                 │             │
         Cancel  │             │ Confirm
                 ↓             ↓
            Close         handleConfirmDelete()
            modal         (AdminPortal.jsx)
                                │
                        ┌───────────────────────────┐
                        │ deleteProject(projectId)  │
                        │ (firebaseService.js)      │
                        └───────────────────────────┘
                                │
                ┌───────────────┼───────────────┐
                │               │               │
                ↓               ↓               ↓
        ┌──────────────┐ ┌────────────┐ ┌──────────────┐
        │ 1. BACKUP    │ │ 2. MARK    │ │ 3. DELETE    │
        │    ITEM      │ │    DEFAULT │ │    LOCAL     │
        │              │ │            │ │              │
        │ • Get item   │ │ If item is │ │ • getInitial │
        │   data       │ │ default:   │ │ • filter()   │
        │ • Add meta:  │ │ • Add      │ │ • remove ID  │
        │   original   │ │   tombstone│ │ • write to   │
        │   collection │ │ • Store in │ │   localStorage
        │   deletedAt  │ │   deleted_ │ │ • Dispatch   │
        │ • Cloud add: │ │   defaults │ │   event      │
        │   deleted_   │ │ • localStorage
        │   items coll │ │ • Firestore│ │              │
        │ • Local add: │ │   doc      │ │ ✓ Instant!   │
        │   localStorage
        │   _deleted_  │ │ ✓ Non-     │ │ (0ms)        │
        │   items      │ │   blocking │ │              │
        │              │ │            │ │              │
        │ ✓ Non-blocking│ └────────────┘ └──────────────┘
        │   (best-     │                      │
        │   effort)    │                      ↓
        │              │        ┌─────────────────────────┐
        └──────────────┘        │ 4. DELETE CLOUD         │
                                │    (non-blocking)       │
                                │                         │
                                │ if (isCloudReady())     │
                                │   • ensureFirebaseAuth()
                                │   • deleteDoc() from    │
                                │     projects collection │
                                │                         │
                                │ ✓ Success              │
                                │   isLive: true          │
                                │                         │
                                │ ✗ Timeout/Error        │
                                │   isLive: false         │
                                │   (but local delete     │
                                │    already done!)       │
                                └─────────────────────────┘
                                        │
                                        ↓
                        ┌─────────────────────────────┐
                        │ Return result:              │
                        │                             │
                        │ {                           │
                        │   success: true,            │
                        │   isLive: true/false,       │
                        │   error?: "msg"             │
                        │ }                           │
                        └─────────────────────────────┘
                                        │
                                        ↓
                        ┌─────────────────────────────┐
                        │ AdminProjectsTab rerenders  │
                        │ • Via ashara_projects_      │
                        │   updated event             │
                        │ • Project card removed      │
                        │   INSTANTLY                 │
                        │                             │
                        │ Toast shows:                │
                        │ "Project removed"           │
                        │ "(from cloud)" OR "(local)" │
                        └─────────────────────────────┘
                                        │
                                        ↓
                        ┌─────────────────────────────┐
                        │ Restore Option Available    │
                        │                             │
                        │ Admin can:                  │
                        │ 1. Click "Restore" button   │
                        │ 2. Upload backup JSON       │
                        │ 3. Project saved again      │
                        └─────────────────────────────┘
```

---

## Cross-Tab Synchronization

```
┌─────────────────────────────────────────────────────────────┐
│          MULTIPLE ADMIN BROWSER TABS OPEN                   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  TAB 1 (Active)                    TAB 2 (Background)      │
│  ┌────────────────────┐            ┌────────────────────┐  │
│  │ AdminProjectsTab   │            │ AdminProjectsTab   │  │
│  │                    │            │                    │  │
│  │ [Project List]     │            │ [Project List]     │  │
│  │ Click: Edit        │            │ (same list)        │  │
│  └────────────────────┘            └────────────────────┘  │
│          │                                    ↑             │
│          │ Save changes                       │             │
│          ↓                                    │             │
│  ┌──────────────────────────────────────┐   │             │
│  │ handleSaveProject()                 │   │             │
│  │                                     │   │             │
│  │ 1. writeLocalJson(storageKey, ...)  │   │             │
│  │    └─ localStorage.setItem(         │   │             │
│  │       'ashara_projects',            │   │             │
│  │       JSON.stringify(newList)       │   │             │
│  │    )                                │   │             │
│  │                                     │   │             │
│  │ 2. window.dispatchEvent(            │   │             │
│  │    new CustomEvent(                 │   │             │
│  │      'ashara_projects_updated',     │   │             │
│  │      { detail: newList }            │   │             │
│  │    )                                │   │             │
│  │    )                                │   │             │
│  │                                     │   │             │
│  │ 3. setDoc() to Firestore            │   │             │
│  │    (async, non-blocking)            │   │             │
│  └──────────────────────────────────────┘   │             │
│          │                                    │             │
│    ┌─────┴─────────────────────────────────┐ │             │
│    │                                       │ │             │
│    ↓ (0ms)                                 │ │             │
│  Custom Event Listener                    │ │             │
│  (in-window only)                         │ │             │
│    └─ TAB 1 rerenders                     │ │             │
│       AdminProjectsTab                    │ │             │
│    └─ TAB 1 state updates                 │ │             │
│    └─ TAB 1 shows new data                │ │             │
│                                           │ │             │
│    Storage Event (cross-tab)              │ │             │
│    Browser fires 'storage' event          │ │             │
│    └─ All OTHER tabs receive it           │ ↓             │
│       (TAB 1 does NOT)                    │ │             │
│                                           │ │ TAB 2:      │
│                                           │ │ storage     │
│                                           │ │ event       │
│                                           │ │ listener    │
│                                           │ │ fires       │
│                                           │ │             │
│                                           │ └─→ Check     │
│                                           │    e.key ===  │
│                                           │    'ashara_   │
│                                           │    projects'  │
│                                           │                │
│                                           │    Parse      │
│                                           │    e.newValue │
│                                           │                │
│                                           │    Call       │
│                                           │    callback   │
│                                           │    with       │
│                                           │    new data   │
│                                           │                │
│                                           └─→ TAB 2       │
│                                              rerenders    │
│                                              INSTANTLY!   │
│                                                            │
└─────────────────────────────────────────────────────────────┘

TIMELINE:
- T=0ms   : TAB 1 saves locally + dispatches custom event
- T=0ms   : TAB 1 rerenders (custom event)
- T=1-5ms : Browser storage event propagates
- T=5-10ms: TAB 2 storage listener fires
- T=10ms  : TAB 2 rerenders (both tabs now synchronized!)
- T=100ms+: Firestore onSnapshot updates all tabs (after cloud sync)
```

---

## Real-Time Data Subscriptions

```
┌─────────────────────────────────────────────────────────────┐
│          subscribeToProjects(callback) Setup                │
└─────────────────────────────────────────────────────────────┘
                            │
            ┌───────────────┼───────────────┐
            │               │               │
            ↓               ↓               ↓
    ┌──────────────┐  ┌────────────┐  ┌──────────────┐
    │ 1. IMMEDIATE │  │ 2. IN-WINDOW│  │ 3. CROSS-TAB │
    │   CALLBACK   │  │   EVENT     │  │   STORAGE    │
    │              │  │             │  │              │
    │ callback(    │  │ addEventListener(
    │ getInitial() │  │ 'ashara_    │  │ addEventListener(
    │ )            │  │ projects_   │  │ 'storage',   │
    │              │  │ updated',   │  │ (e) => {     │
    │ Instant:     │  │ handleEv)   │  │   if (e.key ==
    │ 0ms latency  │  │             │  │   'ashara_   │
    │              │  │ Triggers:   │  │   projects') │
    │ Delivers     │  │ When admin  │  │   callback() │
    │ cached data  │  │ saves proj  │  │ }            │
    │ to component │  │ in same tab │  │              │
    │              │  │             │  │ Detects:     │
    │              │  │ 0ms latency │  │ Changes from │
    │              │  │             │  │ OTHER tabs   │
    │              │  │             │  │              │
    │              │  │             │  │ 1-10ms delay │
    └──────────────┘  └────────────┘  └──────────────┘
            │               │               │
            └───────────────┼───────────────┘
                            │
                            ↓
                    ┌────────────────┐
                    │ 4. FIRESTORE   │
                    │    LISTENER    │
                    │                │
                    │ if (isCloud    │
                    │ Ready())       │
                    │   ensureAuth() │
                    │   onSnapshot(  │
                    │   collection   │
                    │   ('projects') │
                    │   )            │
                    │                │
                    │ Triggers:      │
                    │ When ANY admin │
                    │ in ANY device  │
                    │ saves project  │
                    │ to Firestore   │
                    │                │
                    │ 100-1000ms     │
                    │ latency        │
                    │ (network RTT)  │
                    │                │
                    │ Merges with    │
                    │ tombstones     │
                    │                │
                    │ Writes to      │
                    │ localStorage   │
                    │ (caches)       │
                    │                │
                    │ Calls callback │
                    │ with merged    │
                    │ data           │
                    └────────────────┘
                            │
                            ↓
                    ┌────────────────┐
                    │ FINAL STATE    │
                    │                │
                    │ AdminPortal.jsx│
                    │ setProjects()  │
                    │ updates state  │
                    │                │
                    │ AdminProjectsT │
                    │ ab.jsx renders │
                    │ updated list   │
                    │                │
                    │ filteredProj   │
                    │ useMemo()      │
                    │ recalculates   │
                    │ and rerenders  │
                    │                │
                    │ All tabs show  │
                    │ same data      │
                    └────────────────┘

UNSUBSCRIBE:
useEffect(() => {
  const unsubscribe = subscribeToProjects(callback)
  return () => {
    unsubscribe()  // Remove all 4 listeners
  }
}, [])
```

---

## Project Order Management

```
┌─────────────────────────────────────────────────┐
│          DISPLAY ORDER vs. HERO ORDER            │
└─────────────────────────────────────────────────┘

DISPLAY ORDER (displayOrder field)
├─ Controls position in "Our Works" grid
├─ Values: 1, 2, 3, ... (or empty for auto)
├─ Lower numbers appear first
├─ Used by sortProjects()
└─ Public site gallery shows in this order

HERO ORDER (heroOrder field)
├─ Controls position in Hero carousel
├─ Only applies if isHero === true
├─ Values: 1, 2, 3, ... (or empty for auto)
├─ Lower numbers appear first
├─ Used by sortHeroProjects()
└─ Homepage hero slides show in this order

AUTO-ORDERING:
├─ Numbered items (1, 2, 3) always appear first
├─ Unnumbered items (empty field) appended after
├─ Within each group, they appear in creation order
└─ Example:
   Project A: order 2  → Position 1
   Project B: order 1  → Position 0 (before A)
   Project C: (empty)  → Position 2 (after ordered)
   Project D: (empty)  → Position 3

DUPLICATE DETECTION:
├─ Admin tries to set two projects to order 1
├─ Admin saves first project → order 1 assigned
├─ Admin opens second project modal
├─ Modal shows: "Warning: Also Project #1: 'Old Title'"
├─ Yellow highlight on order input field
├─ Admin can:
│  ├─ Change this project's order to 2
│  ├─ Or leave as is (admin decision)
│  └─ System allows duplicates (admin responsible)
└─ Quick edit in list also shows duplicate warning

API CONTRACT:
export async function saveProject(itemData)
└─ Returns: { success, id, isLive, error? }
   ├─ success: true/false
   ├─ id: "proj_..." (auto-generated if new)
   ├─ isLive: true (cloud), false (local only)
   └─ error?: "reason if failed"

export async function deleteProject(projectId)
└─ Returns: { success, isLive, error? }
   ├─ success: true/false (always false = error)
   ├─ isLive: true (cloud), false (local only)
   └─ error?: "reason if failed"

export async function getDynamicProjects()
└─ Returns: [{ id, title, image, gallery, ... }, ...]
   └─ Already sorted and merged with tombstones
```

---

## Error Handling & Recovery Paths

```
UPLOAD ERROR TREE:

uploadImage() fails
├─ File validation error
│  └─ Show alert("Invalid format or size")
│     └─ User picks different file
│
├─ HEIC conversion error
│  └─ Show alert("Could not convert")
│     └─ User converts to JPG externally
│
├─ Compression error
│  └─ Log warning, use original file
│     └─ Proceed with upload
│
├─ Firebase Storage timeout (12s)
│  └─ uploadTask.cancel()
│     └─ Fallback to data URL
│        └─ Success! (but local only)
│
├─ Firebase auth failure
│  └─ No authenticated user
│     └─ Fallback to data URL
│        └─ Success! (but local only)
│
├─ Network error
│  └─ catch block → Fallback
│     └─ Fallback to data URL
│        └─ Success! (but local only)
│
└─ FileReader fails (catastrophic)
   └─ return { success: false, error: "..." }
      └─ handleSaveProject() aborts
         └─ Toast: "Failed to upload"


DELETE ERROR TREE:

deleteProject() fails
├─ Local cache write error
│  └─ return { success: false }
│     └─ Abort delete, show error
│
├─ Cloud delete error
│  └─ Local already deleted
│     └─ return { success: true, isLive: false }
│        └─ Show Toast: "Deleted locally only"
│        └─ Cloud will sync next sync cycle
│
└─ Backup error
   └─ Non-blocking, logged to console
      └─ Delete still succeeds
         └─ But restore may be incomplete


SAVE ERROR TREE:

saveProject() fails
├─ Local cache write error
│  └─ return { success: false }
│     └─ handleSaveProject() shows error
│        └─ User can retry
│
├─ Cloud save error
│  └─ Local saved, cloud failed
│     └─ return { success: true, isLive: false }
│        └─ Toast: "Saved locally only"
│        └─ Cloud syncs when available
│
├─ Partial gallery upload failure
│  └─ Some files fail, others succeed
│     └─ return { success: true }
│        └─ Toast: "2 of 3 images uploaded"
│        └─ Partial gallery created
│
└─ Image validation error
   └─ return { success: false }
      └─ handleSaveProject() shows specific error
         └─ Toast: "Image URL must use https://"
            └─ User corrects and retries
```

---

## Summary

This architecture ensures:

1. **Instant Local Feedback** (0ms)
   - File uploads show preview immediately
   - Order changes apply instantly in UI
   - Deletes remove card instantly

2. **Background Cloud Sync** (100-1000ms)
   - Non-blocking persistence to Firestore
   - Failures don't prevent local saves
   - `isLive` flag indicates cloud status

3. **Offline-First** (Full CRUD offline)
   - All changes saved to localStorage
   - Cross-tab sync via storage events
   - Cloud syncs when network returns

4. **Multi-Device Sync** (100-1000ms)
   - Firestore onSnapshot broadcasts to all devices
   - Admin A saves → Admin B sees update instantly
   - Tombstones prevent default duplicates

5. **Error Resilience** (Graceful fallbacks)
   - Upload timeout → data URL
   - Cloud unavailable → localStorage
   - Partial batch failures → continue
   - Backup + restore for safety

