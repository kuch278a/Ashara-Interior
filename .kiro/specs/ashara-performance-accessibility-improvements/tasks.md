# Implementation Plan: Performance & Accessibility Improvements

## Overview

This implementation plan delivers production-ready performance optimizations and accessibility enhancements for the Ashara Interiors web application. The work is organized into 9 phases covering foundation components, build configuration, error handling, page integrations, accessibility improvements, testing, and documentation.

**Key Deliverables:**
- Skeleton loading components for premium loading experiences
- Native lazy loading for images with elegant placeholders
- Automated console cleanup via Vite build configuration
- Enhanced error boundaries with luxury-styled recovery UI
- WCAG 2.1 Level AA accessibility compliance
- Comprehensive test coverage and performance benchmarking

**Estimated Effort:** 12-16 hours
**Risk Level:** Low to Medium (additive changes, well-scoped phases)

## Tasks

## Phase 1: Foundation Components

- [ ] 1. Create SkeletonBase component
  - _Requirements: 10.1_
  - Create `src/components/SkeletonBase.jsx` with configurable className, animate, and rounded props
  - Implement shimmer animation using Tailwind classes
  - Support dark/light theme variants
  - Add JSDoc documentation with usage examples

- [ ] 1.1 Add skeleton shimmer animation to Tailwind config
  - _Requirements: 10.1_
  - Update `tailwind.config.js` to add custom shimmer keyframe animation
  - Define gradient backgrounds for light and dark modes
  - Test animation in both themes

- [ ] 1.2 Create SkeletonCard component
  - _Requirements: 4.1, 10.1_
  - Create `src/components/SkeletonCard.jsx` matching ProjectCard dimensions
  - Support `mobile` and `desktop` variants with correct aspect ratios
  - Include placeholders for image, title, and category
  - Add aria-hidden="true" for screen readers

- [ ] 2. Create LazyImage component
  - _Requirements: 2.1, 2.2, 2.4, 3.5_
  - Create `src/components/LazyImage.jsx` with lazy loading support
  - Add props: src, alt, loading, priority, aspectRatio, fallbackSrc
  - Implement skeleton placeholder during load
  - Handle image load/error events
  - Support native lazy loading with `loading` attribute
  - Add fetchpriority for high-priority images

- [ ] 2.1 Implement image fallback handling in LazyImage
  - _Requirements: 3.5_
  - Use existing `imageFallback.js` utility
  - Display meaningful alt text on error
  - Show fallback image with error icon
  - Maintain aspect ratio in error state

## Phase 2: Build Configuration

- [ ] 3. Configure Vite for console statement stripping
  - _Requirements: 1.1, 1.2, 9.1_
  - Update `vite.config.js` to use terser minifier
  - Configure terser options to drop console.log and console.warn
  - Preserve console.error for critical error logging
  - Add devDependency for terser if not present
  - Test production build to verify console stripping

- [ ] 3.1 Verify console cleanup in production bundle
  - _Requirements: 1.1_
  - Build production bundle with `npm run build`
  - Inspect dist/assets/*.js files for console statements
  - Confirm console.log and console.warn are removed
  - Confirm console.error is preserved

## Phase 3: Error Boundary System

- [ ] 4. Create ErrorBoundary component
  - _Requirements: 5.1, 5.2, 5.3_
  - Create `src/components/ErrorBoundary.jsx` class component
  - Implement componentDidCatch lifecycle method
  - Add state for error tracking (hasError, error, errorInfo)
  - Create luxury-styled error UI matching brand aesthetic
  - Add recovery actions: "Try Again", "Go Home"
  - Log errors with component stack in development mode
  - Support dark/light theme

- [ ] 4.1 Add ErrorBoundary to App.jsx page routes
  - _Requirements: 5.1_
  - Wrap each lazy-loaded page component with ErrorBoundary
  - Configure page-specific recovery actions
  - Test error catching with intentional errors

- [ ] 4.2 Enhance root error boundary in main.jsx
  - _Requirements: 5.1, 5.2_
  - Update existing ErrorBoundary in main.jsx
  - Improve error logging with more context
  - Add user-friendly error UI
  - Remove ashara-loader on crash

## Phase 4: Projects Page Integration

- [ ] 5. Add lazy loading to ProjectsPage
  - _Requirements: 2.1, 4.1_
  - Replace `<img>` tags with LazyImage component in ProjectCard
  - Set loading="lazy" for below-fold project images
  - Add skeleton loading state while projects data loads
  - Use SkeletonCard component (6 cards for 2-column grid)
  - Implement LOAD_STATE pattern (IDLE, LOADING, SUCCESS, ERROR)

- [ ] 5.1 Optimize hero slideshow image loading
  - _Requirements: 2.3_
  - Update HeroSlideshow component to use LazyImage
  - Set first slide image to loading="eager" fetchpriority="high"
  - Set subsequent slides to loading="lazy"
  - Preload first 2-3 hero images for smooth transitions

- [ ] 5.2 Add skeleton loading to HomePage Our Works section
  - _Requirements: 4.1_
  - Show SkeletonCard placeholders before projects load
  - Match mobile (2-column) and desktop layouts
  - Smooth fade-in transition from skeleton to real cards

## Phase 5: Accessibility Enhancements

- [ ] 6. Create FormField component with built-in accessibility
  - _Requirements: 3.1, 3.2_
  - Create `src/components/FormField.jsx` wrapper component
  - Automatically wire aria-describedby for error messages
  - Set aria-invalid when validation errors present
  - Add aria-required for required fields
  - Support text inputs, textareas, and selects
  - Include error icon and styling

- [ ] 6.1 Update ContactPage with enhanced form accessibility
  - _Requirements: 3.1, 3.2_
  - Add aria-describedby to form inputs linking to error messages
  - Set aria-invalid on inputs with validation errors
  - Auto-focus first error field on validation failure
  - Improve error announcements with role="alert" and aria-live="assertive"

- [ ] 6.2 Add loading state announcements for screen readers
  - _Requirements: 3.3_
  - Add visually-hidden live region for loading announcements
  - Announce "Loading projects..." / "Loaded X projects" on ProjectsPage
  - Announce form submission states in ContactPage
  - Use aria-live="polite" for non-critical updates

- [ ] 6.3 Implement focus management for page transitions
  - _Requirements: 3.4_
  - Focus main content after page navigation in App.jsx
  - Ensure skip-to-content link works correctly
  - Test keyboard navigation flow across all pages

## Phase 6: Admin Portal Loading States

- [ ] 7. Add skeleton loading to Admin Portal
  - _Requirements: 4.3_
  - Create SkeletonList component for table rows
  - Show skeleton placeholders in Projects tab while loading
  - Show skeleton placeholders in Testimonials tab while loading
  - Show skeleton placeholders in Consultations tab while loading
  - Match table structure with appropriate column widths

- [ ] 7.1 Add offline mode indicator to Admin Portal
  - _Requirements: 1.3_
  - Display "Offline Mode" badge when isCloudReady() returns false
  - Warn users that changes are local-only
  - Style badge with luxury aesthetic
  - Position in header next to Director Atelier title

## Phase 7: Mobile Touch Enhancements

- [ ] 8. Add touch feedback to swipeable components
  - _Requirements: 6.1, 6.2_
  - Update useTouchSwipe hook to track touch velocity
  - Add CSS transform during active swipe (subtle scale/opacity)
  - Implement momentum-based animation on swipe release
  - Test on physical mobile devices

- [ ] 8.1 Prevent double-tap zoom on interactive elements
  - _Requirements: 6.3_
  - Add touch-action: manipulation to button classes in index.css
  - Apply to .btn-ashara-primary, .project-card, navigation links
  - Test on iOS Safari and Chrome mobile

## Phase 8: Testing & Validation

- [ ] 9. Update existing e2e tests
  - _Requirements: All_
  - Run full Playwright suite (`npm run test:e2e`)
  - Verify all 14 existing tests still pass
  - Fix any regressions introduced by changes

- [ ] 9.1 Add new e2e test for skeleton loading
  - _Requirements: 4.1_
  - Create `tests/e2e/skeleton-loading.spec.js`
  - Test ProjectsPage shows skeletons before data loads
  - Verify skeletons are replaced with real content
  - Test both mobile and desktop viewports

- [ ] 9.2 Add new e2e test for lazy loading
  - _Requirements: 2.1_
  - Add test case to verify images have loading="lazy" attribute
  - Test that images load as user scrolls (via scroll simulation)
  - Verify hero first image has loading="eager"

- [ ] 9.3 Add accessibility e2e tests
  - _Requirements: 3.1, 3.2, 3.3_
  - Create `tests/e2e/accessibility.spec.js`
  - Test keyboard navigation through all pages
  - Verify skip-to-content link functionality
  - Test form validation error focus management
  - Verify aria attributes on form fields

- [ ] 10. Manual accessibility audit
  - _Requirements: 8.3_
  - Test keyboard navigation: Tab through all interactive elements
  - Verify focus indicators are visible
  - Test screen reader announcements (NVDA/JAWS/VoiceOver)
  - Verify loading state announcements
  - Verify form error announcements
  - Check color contrast ratios (should already pass)

- [ ] 10.1 Run axe-core accessibility scan
  - _Requirements: 8.3_
  - Add axe-core to Playwright tests (if not present)
  - Run automated accessibility scan on all pages
  - Fix any critical or serious violations
  - Document any warnings for future improvement

- [ ] 11. Performance benchmarking
  - _Requirements: 7.1, 7.2_
  - Run Lighthouse audit on current production site (baseline)
  - Build and deploy changes to test environment
  - Run Lighthouse audit on updated site
  - Compare metrics: Performance score, FCP, LCP, TTI
  - Measure network payload reduction on Projects page
  - Verify >= 30% reduction in initial page weight

## Phase 9: Documentation & Polish

- [ ] 12. Update README.md
  - _Requirements: All_
  - Add "Performance & Accessibility Features" section
  - Document native lazy loading implementation
  - Document skeleton loading states
  - Document WCAG 2.1 Level AA compliance
  - Document error boundary pattern
  - Document production console cleanup

- [ ] 12.1 Update AGENTS.md
  - _Requirements: 9.2, 9.3_
  - Add "Component Patterns" section
  - Document SkeletonBase and SkeletonCard usage
  - Document LazyImage component API
  - Document ErrorBoundary wrapper pattern
  - Document FormField accessibility helper

- [ ] 12.2 Add JSDoc comments to new components
  - _Requirements: 9.2, 9.3_
  - Add comprehensive JSDoc to SkeletonBase.jsx
  - Add comprehensive JSDoc to LazyImage.jsx
  - Add comprehensive JSDoc to ErrorBoundary.jsx
  - Add comprehensive JSDoc to FormField.jsx (if created)
  - Include prop types, usage examples, accessibility notes

## Notes

### Testing Strategy
- Run full e2e suite after each phase completion
- Manual accessibility testing with keyboard and screen readers
- Performance benchmarking before/after on actual production build
- Cross-browser testing on Chrome, Firefox, Safari, Edge

### Rollback Plan
- All new components are isolated and can be removed individually
- Console stripping is build config only - revert vite.config.js
- LazyImage is drop-in replacement - revert to `<img>` tags if issues
- Error boundaries are opt-in wrappers - easy to remove

### Success Metrics
- Zero console.log/warn in production bundle ✓
- Projects page payload reduced by 30%+ ✓
- All 14 e2e tests passing ✓
- Zero critical axe-core violations ✓
- Lighthouse Performance score >= 90 ✓

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "2.1"] },
    { "id": 1, "tasks": ["3.1"] },
    { "id": 2, "tasks": ["4.1", "4.2"] },
    { "id": 3, "tasks": ["5.1", "5.2", "6.1", "6.2", "6.3", "7.1", "8.1"] },
    { "id": 4, "tasks": ["9.1", "9.2", "9.3", "10.1", "11"] },
    { "id": 5, "tasks": ["12.1", "12.2"] }
  ]
}
```

