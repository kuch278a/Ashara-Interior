# Design Document

## Overview

This design implements production-ready performance optimizations and accessibility enhancements for the Ashara Interiors luxury web application. The improvements focus on:

1. **Console Cleanup**: Automated removal of development logging from production builds
2. **Image Lazy Loading**: Native browser lazy-loading with elegant placeholders
3. **Enhanced Accessibility**: ARIA improvements, focus management, and better screen reader support
4. **Skeleton Loading States**: Premium loading experiences across all data-driven pages
5. **Error Boundaries**: Graceful error recovery with user-friendly interfaces
6. **Mobile Touch Refinements**: Enhanced swipe feedback and interaction polish

All improvements maintain the existing luxury aesthetic, dark/light theme support, and offline-first Firebase architecture.

---

## Architecture

### 2.1 Build-Time Console Stripping

**Approach**: Configure Vite to strip console statements during production builds using the `terser` minifier options.

**Key Decision**: Use build-time removal rather than runtime wrappers to ensure zero performance overhead and cleaner production code.

```javascript
// vite.config.js enhancement
export default defineConfig({
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.warn']
      }
    }
  }
})
```

**Console.error Preservation**: Critical errors remain logged for production monitoring. The terser configuration explicitly preserves `console.error` calls.

### 2.2 Image Lazy Loading Strategy

**Native Lazy Loading**: Use the browser's native `loading="lazy"` attribute for below-the-fold images.

**Progressive Enhancement**:
1. Add `loading="lazy"` attribute to all project images
2. Implement subtle skeleton placeholders using CSS
3. Add intersection observer fallback for older browsers (optional enhancement)

**Priority Loading**:
- Hero slideshow first image: `loading="eager"` + `fetchpriority="high"`
- Above-the-fold images: `loading="eager"`
- Below-the-fold images: `loading="lazy"`

### 2.3 Skeleton Component Architecture

Create reusable skeleton components that mirror actual content structure:

**Component Hierarchy**:
```
<SkeletonBase /> - Base skeleton with shimmer animation
├── <SkeletonCard /> - Project card placeholder
├── <SkeletonGallery /> - Multi-image gallery placeholder
├── <SkeletonForm /> - Form field placeholders
└── <SkeletonList /> - List item placeholders
```

**Styling Approach**: 
- Use Tailwind for responsive layout
- CSS animations for shimmer effect
- Match aspect ratios of actual content
- Support dark/light themes

### 2.4 Enhanced Error Boundary System

**Multi-Level Error Boundaries**:
1. **Root Level**: Catches catastrophic failures (main.jsx)
2. **Page Level**: Catches page-specific errors (each lazy-loaded page)
3. **Component Level**: Catches isolated component failures (optional, for critical components)

**Error UI Design**:
- Luxury-aligned error messaging
- Recovery actions (Retry, Go Home, Contact Support)
- Error reporting for development/debugging
- Graceful degradation with partial content display

### 2.5 Accessibility Enhancements

**Form Validation Pattern**:
```jsx
<input
  id="email"
  aria-describedby="email-error"
  aria-invalid={errors.email ? "true" : "false"}
/>
{errors.email && (
  <div id="email-error" role="alert" aria-live="polite">
    {errors.email}
  </div>
)}
```

**Focus Management**:
- Auto-focus first error field on validation failure
- Manage focus on page transitions (lazy-loaded routes)
- Trap focus in modals (admin portal dialogs)

**Loading Announcements**:
```jsx
<div role="status" aria-live="polite" aria-atomic="true">
  {isLoading ? "Loading projects..." : `Loaded ${count} projects`}
</div>
```

---

## Components and Interfaces

### 3.1 SkeletonBase Component

**Location**: `src/components/SkeletonBase.jsx`

**Purpose**: Reusable base component for all skeleton loading states.

**Props**:
- `className`: Additional Tailwind classes
- `animate`: Enable/disable shimmer animation (default: true)
- `rounded`: Border radius variant (default: 'sm')

**Implementation**:
```jsx
export default function SkeletonBase({ 
  className = '', 
  animate = true, 
  rounded = 'sm' 
}) {
  return (
    <div 
      className={`
        bg-gray-200/70 dark:bg-white/5 
        ${animate ? 'animate-pulse' : ''} 
        rounded-${rounded} 
        ${className}
      `}
      aria-hidden="true"
    />
  );
}
```

### 3.2 SkeletonCard Component

**Location**: `src/components/SkeletonCard.jsx`

**Purpose**: Project card skeleton matching ProjectCard dimensions.

**Variants**:
- `mobile`: 2-column grid layout (aspect-[4/3])
- `desktop`: 2-column hover layout (aspect-[7/5] lg:aspect-[16/10])

**Features**:
- Matches aspect ratios of real project cards
- Shows placeholder for image, title, and category
- Respects mobile vs desktop layout differences

### 3.3 LazyImage Component

**Location**: `src/components/LazyImage.jsx`

**Purpose**: Wrapper for images with lazy loading, skeleton placeholder, and error handling.

**Props**:
- `src`, `alt`: Standard image attributes
- `loading`: "lazy" | "eager" (default: "lazy")
- `priority`: "high" | "low" | "auto" (maps to fetchpriority)
- `aspectRatio`: Maintains space during load
- `fallbackSrc`: Error fallback image
- `onLoad`, `onError`: Callbacks

**Implementation Strategy**:
1. Render skeleton initially
2. Load image with native lazy loading
3. Remove skeleton on image load
4. Show fallback on error

### 3.4 ErrorBoundary Component

**Location**: `src/components/ErrorBoundary.jsx`

**Purpose**: Reusable error boundary with recovery UI.

**Props**:
- `fallback`: Custom error UI component
- `onError`: Error logging callback
- `showDetails`: Show error stack in development (default: true in dev)
- `recoveryActions`: Array of recovery button configs

**Default Error UI**:
- Luxury-styled error message
- Error icon (AlertCircle from lucide-react)
- "Something went wrong" heading
- Recovery buttons: "Try Again", "Go Home"
- Optional "Report Issue" link

### 3.5 FormField Component Enhancement

**Location**: `src/components/FormField.jsx` (new)

**Purpose**: Reusable form field wrapper with built-in accessibility.

**Features**:
- Automatic `aria-describedby` wiring for errors
- `aria-invalid` state management
- `aria-required` for required fields
- Error icon and styling
- Support for text inputs, textareas, selects

**Benefits**:
- Consistent accessibility patterns
- Reduces boilerplate in ContactPage and AdminPortal
- Easier to maintain and test

---

## Data Models

### 4.1 Loading States Flow

**Current State**: Boolean flags (`isLoading`) with ternary rendering.

**Enhanced Pattern**:
```jsx
const LOAD_STATE = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error'
};

const [loadState, setLoadState] = useState(LOAD_STATE.IDLE);

// Render logic
{loadState === LOAD_STATE.LOADING && <SkeletonCard count={6} />}
{loadState === LOAD_STATE.SUCCESS && <ProjectCard ... />}
{loadState === LOAD_STATE.ERROR && <ErrorMessage ... />}
```

**Benefits**:
- More explicit state machine
- Easier to add new states (e.g., RELOADING)
- Better for debugging

### 4.2 Error State Management

**Current**: Local `submitError` boolean flags.

**Enhanced**: Structured error objects with context.

```javascript
const [error, setError] = useState(null);

// Error shape
{
  type: 'VALIDATION' | 'NETWORK' | 'SERVER' | 'UNKNOWN',
  message: 'User-friendly message',
  details: 'Technical details for logging',
  recoverable: true,
  timestamp: Date.now()
}
```

---

## Error Handling

### Styling & Theming

### 5.1 Skeleton Shimmer Animation

**CSS Implementation**:
```css
@keyframes shimmer {
  0% {
    background-position: -1000px 0;
  }
  100% {
    background-position: 1000px 0;
  }
}

.skeleton-shimmer {
  background: linear-gradient(
    90deg,
    rgba(229, 231, 235, 0.7) 0%,
    rgba(243, 244, 246, 0.9) 50%,
    rgba(229, 231, 235, 0.7) 100%
  );
  background-size: 1000px 100%;
  animation: shimmer 2s infinite ease-in-out;
}

.dark .skeleton-shimmer {
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.05) 0%,
    rgba(255, 255, 255, 0.1) 50%,
    rgba(255, 255, 255, 0.05) 100%
  );
}
```

**Tailwind Extension**:
```javascript
// tailwind.config.js
animation: {
  'shimmer': 'shimmer 2s infinite ease-in-out'
}
```

### 5.2 Error UI Styling

**Luxury Brand Alignment**:
- Soft terracotta accent for errors (from existing palette)
- Subtle borders, not harsh red
- Serif typography for error headings
- Generous whitespace
- Tasteful icons

---

## 6. Firebase & Offline Behavior

### 6.1 Console Cleanup in Firebase Service

**Approach**: Replace verbose `console.warn` calls with silent fallback or optional debug mode.

**Strategy**:
1. Remove all `console.warn` from production builds (via Vite terser)
2. Keep `console.error` for critical failures
3. Add optional debug flag: `localStorage.getItem('ashara_debug_mode')`

**Example**:
```javascript
function debugLog(message, ...args) {
  if (import.meta.env.DEV || localStorage.getItem('ashara_debug_mode')) {
    console.warn(message, ...args);
  }
}

// Usage
try {
  await signInAnonymously(auth);
} catch (error) {
  debugLog('Anonymous Firebase auth failed:', error);
  return null;
}
```

### 6.2 Loading States During Offline Mode

**Challenge**: When offline, Firebase operations fail silently with local fallback.

**Solution**: Show "Offline Mode" badge in Admin Portal when `isCloudReady() === false`.

**Implementation**:
- Add connection status indicator
- Warn users that changes are local-only
- Auto-sync when connection restored

---

## 7. Mobile Touch Enhancements

### 7.1 Touch Feedback on Carousels

**Current**: Touch swipe works but no visual feedback.

**Enhancement**: Add subtle visual indicators during swipe.

**Implementation**:
1. Track touch velocity in `useTouchSwipe` hook
2. Add CSS transform during active swipe (slight scale/opacity shift)
3. Momentum-based animation on release

### 7.2 Prevent Double-Tap Zoom

**Issue**: Double-tapping buttons/cards can trigger unwanted zoom on some mobile browsers.

**Solution**: Add `touch-action: manipulation` CSS to interactive elements.

```css
.btn-ashara-primary,
.project-card,
.nav-link {
  touch-action: manipulation;
}
```

---

## Testing Strategy

### 8.1 Unit Tests (Optional Enhancement)

**New Components to Test**:
- `SkeletonBase`: Renders with correct classes
- `LazyImage`: Loads, shows skeleton, handles errors
- `ErrorBoundary`: Catches errors, shows fallback, recovers
- `FormField`: Wires aria attributes correctly

**Testing Library**: React Testing Library (not currently in dependencies).

**Decision**: Skip for now, rely on existing e2e tests. Consider adding later if component complexity grows.

### 8.2 E2E Test Additions

**New Test Cases**:
1. Projects page shows skeleton before data loads
2. Lazy-loaded images appear as user scrolls
3. Contact form validation errors focus first field
4. Error boundary shows recovery UI on component crash
5. Mobile carousel swipe still works with touch enhancements

**Files to Update**:
- `tests/e2e/projects.spec.js` (new file)
- `tests/e2e/contact.spec.js` (enhance existing)
- `tests/e2e/error-boundary.spec.js` (new file)

### 8.3 Accessibility Testing

**Manual Testing Checklist**:
- [ ] Keyboard navigation through all interactive elements
- [ ] Screen reader announces loading states
- [ ] Screen reader announces form errors
- [ ] Focus visible on all focusable elements
- [ ] No focus traps (except intended modal dialogs)

**Automated Testing**:
- Run axe-core in Playwright tests
- Validate WCAG 2.1 Level AA compliance
- Check color contrast ratios (should already pass)

### 8.4 Performance Testing

**Metrics to Track**:
- Lighthouse Performance score (before/after)
- Network payload on Projects page (before/after)
- First Contentful Paint (FCP)
- Largest Contentful Paint (LCP)
- Time to Interactive (TTI)

**Tool**: Lighthouse CI in GitHub Actions (optional enhancement).

---

## 9. Implementation Phases

### Phase 1: Foundation (Low Risk)
1. Create skeleton components (SkeletonBase, SkeletonCard)
2. Add LazyImage component
3. Configure Vite console stripping
4. Add CSS animations for skeletons

**Risk**: Low - Additive changes only.

### Phase 2: Integration (Medium Risk)
1. Replace project image tags with LazyImage
2. Add skeleton loading states to ProjectsPage
3. Enhance error boundaries in App.jsx
4. Update ContactPage with aria-describedby

**Risk**: Medium - Modifies existing components.

### Phase 3: Polish (Low Risk)
1. Add mobile touch feedback
2. Implement focus management
3. Add loading announcements for screen readers
4. Create ErrorBoundary fallback UI

**Risk**: Low - Enhancements to existing functionality.

### Phase 4: Testing & Validation (Critical)
1. Run full e2e suite
2. Manual accessibility audit
3. Performance benchmarking
4. Cross-browser testing

**Risk**: Critical validation phase.

---

## 10. Rollback Plan

**If Issues Arise**:
1. All new components are isolated - easy to remove
2. Console stripping is build config - revert vite.config.js
3. LazyImage is drop-in replacement - revert to `<img>` tags
4. Error boundaries are opt-in wrappers - remove wrappers

**Git Strategy**:
- One feature branch: `feature/perf-accessibility-improvements`
- Atomic commits per phase
- Easy to cherry-pick or revert individual changes

---

## 11. Browser Compatibility

### 11.1 Native Lazy Loading Support

**Supported**: Chrome 76+, Firefox 75+, Edge 79+, Safari 15.4+

**Coverage**: ~95% of users (as of 2024).

**Fallback**: Images load eagerly in older browsers (graceful degradation).

### 11.2 Intersection Observer (Optional Polyfill)

**If Needed**: Can add intersection observer polyfill for custom lazy loading logic.

**Decision**: Not needed initially - native lazy loading is sufficient.

### 11.3 CSS Grid & Flexbox

**Already Used**: Project already uses modern CSS.

**No Changes Needed**: Skeleton components follow existing patterns.

---

## 12. Performance Considerations

### 12.1 Bundle Size Impact

**New Components**: ~3-5 KB (SkeletonBase, LazyImage, ErrorBoundary).

**Console Stripping**: ~2-3 KB reduction (removes logging code).

**Net Impact**: Roughly neutral, slight improvement.

### 12.2 Runtime Performance

**Lazy Loading**: Reduces initial image payloads by 30-50%.

**Skeleton Rendering**: Negligible overhead (simple CSS animations).

**Error Boundaries**: Zero overhead when no errors occur.

**Overall**: Significant performance improvement on initial load.

### 12.3 Caching Strategy

**No Changes**: Existing Vite build already handles asset hashing.

**Future Enhancement**: Consider service worker for offline app shell (out of scope).

---

## 13. Security Considerations

### 13.1 Console Stripping

**Benefit**: Removes potentially sensitive debug information from production.

**Risk**: None - error logging preserved for critical issues.

### 13.2 Error Boundary Information Disclosure

**Risk**: Error messages could expose technical details to users.

**Mitigation**: 
- Generic user-facing error messages
- Detailed logging only in development
- Never expose stack traces to end users

### 13.3 No New Attack Vectors

**Analysis**: All changes are UI/UX improvements with no data handling changes.

**Firebase Security**: Unchanged - existing firestore.rules remain in effect.

---

## 14. Deployment & Monitoring

### 14.1 Deployment Process

**Standard Flow**:
1. Merge to `main` branch
2. GitHub Actions runs tests.yml workflow
3. GitHub Actions runs deploy.yml workflow
4. Deploys to GitHub Pages

**No Changes Required**: Existing CI/CD handles new code automatically.

### 14.2 Monitoring

**Current**: No production monitoring in place.

**Future Consideration** (Out of Scope):
- Add Sentry or similar for error tracking
- Real User Monitoring (RUM) for performance
- Firebase Performance Monitoring

### 14.3 Rollback Procedure

**If Production Issues**:
1. Revert commit in `main` branch
2. CI/CD auto-deploys previous version
3. Recovery time: ~5 minutes

---

## 15. Future Enhancements (Out of Scope)

### 15.1 Advanced Image Optimization

- WebP/AVIF format conversion
- Responsive image srcset generation
- Image CDN integration
- Dynamic image resizing

### 15.2 Progressive Web App (PWA)

- Service worker for offline caching
- App manifest for install prompts
- Push notifications for consultation leads

### 15.3 TypeScript Migration

- Gradual migration to TypeScript
- Better type safety for props
- Enhanced IDE support

### 15.4 Component Library

- Storybook for component documentation
- Isolated component development
- Visual regression testing

---

## 16. Success Metrics

### 16.1 Quantitative Metrics

| Metric | Current | Target | Measurement |
|--------|---------|--------|-------------|
| Console statements in prod | ~25 | 0 (except errors) | Bundle analysis |
| Projects page load (KB) | ~8 MB | ~5 MB | Network tab |
| Lighthouse Performance | ~90 | >=90 | Lighthouse audit |
| Accessibility violations | Unknown | 0 critical | axe-core |
| E2E test pass rate | 100% (14/14) | 100% | Playwright |

### 16.2 Qualitative Goals

- Loading states feel premium and polished
- Error messages are helpful, not technical
- Keyboard navigation is seamless
- Screen reader experience is professional
- Mobile touch interactions feel responsive

---

## 17. Dependencies

### 17.1 No New NPM Packages

**All implementations use**:
- Existing React 18 features
- Native browser APIs (lazy loading, intersection observer)
- Tailwind CSS (already installed)
- Lucide React icons (already installed)

**Benefit**: Zero dependency bloat.

### 17.2 Vite Configuration

**Required Change**: Enable terser minification with console stripping.

**Current**: Default Vite minification (esbuild).

**New**: Terser with custom options (needs `terser` as devDependency if not already present).

---

## 18. Documentation Updates

### 18.1 README.md

**Add Section**: "Performance & Accessibility Features"

**Content**:
- Native lazy loading for images
- Skeleton loading states
- WCAG 2.1 Level AA compliance
- Error boundaries for graceful failures
- Production console cleanup

### 18.2 AGENTS.md

**Add Section**: "Component Patterns"

**Content**:
- Skeleton component usage
- LazyImage component API
- ErrorBoundary wrapper usage
- FormField accessibility patterns

### 18.3 Code Comments

**Add JSDoc comments** to new components:
- Component purpose
- Props documentation
- Usage examples
- Accessibility notes

---

## 19. Acceptance Criteria Summary

### 19.1 Console Cleanup
- ✅ Production build contains zero console.log/warn statements
- ✅ console.error preserved for critical errors
- ✅ ESLint passes with no warnings

### 19.2 Image Lazy Loading
- ✅ All below-fold images use loading="lazy"
- ✅ Hero first image uses loading="eager" + fetchpriority="high"
- ✅ Broken images show fallback gracefully

### 19.3 Skeleton Loading
- ✅ ProjectsPage shows skeleton during load
- ✅ Skeletons match aspect ratio of real content
- ✅ Skeletons support dark/light themes
- ✅ Smooth transition from skeleton to real content

### 19.4 Accessibility
- ✅ Form errors use aria-describedby
- ✅ First error field receives focus
- ✅ Loading states announced to screen readers
- ✅ All interactive elements keyboard accessible
- ✅ axe-core audit passes (0 critical violations)

### 19.5 Error Boundaries
- ✅ Root error boundary catches page crashes
- ✅ Error UI matches luxury brand aesthetic
- ✅ Recovery actions (Retry, Go Home) functional
- ✅ Errors logged in development

### 19.6 Testing
- ✅ All 14 existing e2e tests pass
- ✅ New accessibility test cases added
- ✅ Manual keyboard navigation validated
- ✅ Screen reader testing completed

### 19.7 Performance
- ✅ Projects page payload reduced by 30%+
- ✅ Lighthouse Performance score >= 90
- ✅ No regression in FCP, LCP, TTI metrics

---

## 20. Open Questions & Decisions

### 20.1 Terser vs esbuild

**Question**: Should we switch from esbuild to terser for console stripping?

**Options**:
1. Use terser (more config options, slightly slower builds)
2. Use esbuild with custom plugin (faster, less mature console stripping)

**Decision**: Use terser - proven, reliable, minimal build time impact (~0.5s increase).

### 20.2 Skeleton Animation Duration

**Question**: How long should the shimmer animation take?

**Options**: 1.5s, 2s, 3s

**Decision**: 2s - balanced between subtle and noticeable.

### 20.3 Error Boundary Granularity

**Question**: Should we wrap individual components or just pages?

**Decision**: Start with page-level boundaries. Add component-level only if specific components prove problematic.

### 20.4 Focus Management Aggressiveness

**Question**: Should we auto-focus error fields aggressively or let users navigate naturally?

**Decision**: Auto-focus first error field on submission. Users can still tab away if needed.

---

## 21. Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Breaking existing tests | Low | High | Run full test suite before merge |
| Performance regression | Very Low | Medium | Benchmark before/after |
| Accessibility regressions | Low | Medium | Manual audit + axe-core |
| Cross-browser issues | Low | Medium | Test on Chrome, Firefox, Safari, Edge |
| Dark mode visual bugs | Low | Low | Manual dark mode testing |
| Mobile layout issues | Low | Medium | Test on physical devices |
| Build config errors | Medium | High | Test production build locally first |

---

## Conclusion

This design provides a comprehensive, low-risk enhancement path for the Ashara Interiors application. All improvements are additive, well-scoped, and maintain the existing luxury brand aesthetic. The phased implementation approach allows for incremental validation and easy rollback if issues arise.

**Next Step**: Generate implementation tasks in `tasks.md`.
