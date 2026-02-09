# ArtConnect Mobile-Friendliness Audit Report

**Date**: February 9, 2026  
**Scope**: All pages, forms, modals, CRUD flows, payment, and media management  
**Devices**: iPhone Safari, Android Chrome, Small-screen (320px-375px)

---

## Executive Summary

ArtConnect uses Tailwind CSS responsive utilities and Radix UI primitives, providing a reasonable baseline for mobile. However, several **critical** and **high-severity** issues were identified that degrade the mobile experience, particularly around touch targets, overflow, modal sizing, and the AI assistant widget.

---

## CRITICAL ISSUES (P0 - Must Fix)

### 1. AI Assistant Chat Widget Overflows on Small Screens
**Severity**: CRITICAL  
**Affected**: All pages (iPhone SE, small Android devices)  
**Issue**: The AI assistant card is fixed at `w-96` (384px), which exceeds the viewport width on screens < 400px (iPhone SE = 375px). It also has `fixed bottom-6 right-6`, causing horizontal overflow and partial inaccessibility.  
**Recommendation**: Change to `w-[calc(100vw-2rem)] sm:w-96` and adjust positioning to `right-4 bottom-4` on mobile.

### 2. Gallery Category Filter Buttons Overflow Horizontally
**Severity**: CRITICAL  
**Affected**: Public Gallery page, Opportunities page  
**Issue**: Category filter buttons use `flex-wrap gap-2` which works on desktop but on small screens 10+ small buttons still create visual clutter. No horizontal scroll container is provided, so buttons wrap into 4-5 rows taking excessive vertical space.  
**Recommendation**: On mobile, use a horizontal scrollable container with `overflow-x-auto` and `flex-nowrap`, or switch to a dropdown/select element.

### 3. Checkout Billing Form Grid Breaks on Small Screens
**Severity**: CRITICAL  
**Affected**: Checkout page (/checkout)  
**Issue**: `grid grid-cols-2 gap-4` for City/State fields (line 299) has no mobile breakpoint. On 320px screens, each column is only ~140px wide, making inputs cramped and hard to tap.  
**Recommendation**: Change to `grid grid-cols-1 sm:grid-cols-2 gap-4`.

---

## HIGH ISSUES (P1 - Should Fix Soon)

### 4. Landing Page Hero Title Too Large on Mobile
**Severity**: HIGH  
**Affected**: Landing page  
**Issue**: Job title uses `text-4xl md:text-6xl` but on small screens, long job titles like "Motion Graphics Designer" overflow or force very tight wrapping. The `4xl` (36px) is still large for 320px screens.  
**Recommendation**: Use `text-2xl sm:text-4xl md:text-6xl` for better scaling.

### 5. Dashboard Gallery Hover Actions Not Accessible on Touch
**Severity**: HIGH  
**Affected**: Home/Dashboard page (artwork management)  
**Issue**: Edit, delete, visibility toggle, and featured toggle buttons only appear on hover (`opacity-0 group-hover:opacity-100`). On touch devices, there is no hover state, making these actions invisible and inaccessible. Users must long-press or tap precisely to trigger the overlay.  
**Recommendation**: On mobile, show action buttons below the image or use a tap-to-reveal pattern instead of hover. Add `group-focus-within:opacity-100` and consider touch detection.

### 6. Signup Form Name Fields Too Narrow
**Severity**: HIGH  
**Affected**: Signup page  
**Issue**: `grid grid-cols-2 gap-4` for First/Last Name (line 175) makes each input only ~150px on small screens. With `pl-10` for the icon, usable input area is ~100px.  
**Recommendation**: Stack to `grid grid-cols-1 sm:grid-cols-2 gap-4` on mobile.

### 7. MediaUploader Modal Overflow
**Severity**: HIGH  
**Affected**: Dashboard upload modal  
**Issue**: Upload modal uses `max-w-4xl max-h-[90vh]` which is good, but file metadata fields (title, description, category, visibility per file) create very tall scrollable content on mobile. The batch operations toolbar adds complexity. Individual file cards have side-by-side layouts that may break.  
**Recommendation**: On mobile, stack file preview and metadata vertically. Simplify batch toolbar to a collapsible section.

### 8. Cart Drawer Item Layout Cramped
**Severity**: HIGH  
**Affected**: Cart drawer (all pages)  
**Issue**: Cart item layout uses `flex gap-4` with a `w-20 h-20` thumbnail. On small screens (320px), the remaining space for title/artist/price is very limited (~180px), causing text truncation.  
**Recommendation**: Reduce thumbnail to `w-16 h-16` on mobile, or stack layout vertically.

### 9. Mobile Menu Missing Theme Toggle and Notifications
**Severity**: HIGH  
**Affected**: Navigation (mobile menu)  
**Issue**: Desktop nav shows Theme Toggle and NotificationCenter, but the mobile hamburger menu doesn't include them. Users on mobile have no way to toggle dark mode or view notifications.  
**Recommendation**: Add ThemeToggle and NotificationCenter to the mobile menu.

---

## MEDIUM ISSUES (P2 - Plan to Fix)

### 10. Public Gallery Grid Too Dense on Small Phones
**Severity**: MEDIUM  
**Affected**: Public Gallery  
**Issue**: Gallery grid uses `grid-cols-2 md:grid-cols-3 lg:grid-cols-6`. On 320px screens, each card is ~150px wide. The overlay text (title, artist, price, buy button, stats) becomes very crowded and hard to read.  
**Recommendation**: Consider `grid-cols-1 sm:grid-cols-2` for phones under 375px.

### 11. Featured Artwork Thumbnails Too Small on Mobile
**Severity**: MEDIUM  
**Affected**: Landing page featured section  
**Issue**: Featured artwork uses `w-24 md:w-28` (96px/112px). On mobile, these are too small to appreciate artwork. Text at `text-[10px]` and `text-[9px]` is below WCAG minimum readable size.  
**Recommendation**: Increase mobile thumbnails to `w-32` minimum and text to at least `text-xs` (12px).

### 12. Forum Page Category Cards Need Touch Optimization
**Severity**: MEDIUM  
**Affected**: Forum page  
**Issue**: Category cards have standard padding but reply/view count indicators are small. Touch targets for category selection may be under the 44x44px minimum.  
**Recommendation**: Ensure all interactive elements are at least 44x44px touch target.

### 13. Select Dropdowns Use Native `<select>` on Gallery Sort
**Severity**: MEDIUM  
**Affected**: Public Gallery, Artists tab  
**Issue**: Sort dropdowns use native `<select>` elements (line 503-512 in public-gallery.tsx) while category filters use shadcn components. Inconsistent styling. Native selects behave differently on iOS (picker wheel) vs Android (dropdown).  
**Recommendation**: Use shadcn `Select` component consistently for uniform cross-platform behavior.

### 14. Enlarged Image Overlay Not Swipe-Dismissible
**Severity**: MEDIUM  
**Affected**: Landing page, Public Gallery  
**Issue**: Enlarged artwork overlay (`fixed inset-0 z-50`) requires clicking "anywhere to close." On mobile, there's no swipe-to-dismiss gesture, and the info panel at bottom may overlap with phone navigation bars (iPhone home indicator).  
**Recommendation**: Add a visible close button and safe-area padding for iOS.

---

## LOW ISSUES (P3 - Nice to Have)

### 15. Admin Login Form Not Optimized for Mobile
**Severity**: LOW  
**Affected**: Sign-in page (admin section)  
**Issue**: Admin login expands inline with two inputs and two buttons in a row (`flex gap-2`). On small screens, "Login as Admin" and "Cancel" buttons may get cramped.  
**Recommendation**: Stack buttons vertically on mobile.

### 16. Scroll Performance on Gallery with Many Items
**Severity**: LOW  
**Affected**: Public Gallery, Landing page  
**Issue**: All gallery items render in DOM without virtualization. With 100+ artworks, scrolling performance may degrade on older mobile devices. Images load without `loading="lazy"`.  
**Recommendation**: Add `loading="lazy"` to all gallery images. Consider virtual scrolling for large lists.

### 17. Landing Page Background Grid Performance
**Severity**: LOW  
**Affected**: Landing page  
**Issue**: 24 background images render simultaneously in a grid with opacity animation and 4-second auto-shuffle interval. On slower mobile connections, this creates multiple network requests and potential layout shifts.  
**Recommendation**: Reduce grid to 6-8 images on mobile. Add `loading="lazy"` and consider `srcset` for smaller thumbnails.

### 18. Input Zoom on iOS Safari
**Severity**: LOW  
**Affected**: All form inputs (iPhone Safari specific)  
**Issue**: iOS Safari auto-zooms when focusing inputs with font-size < 16px. Several inputs use default shadcn styling which may be 14px.  
**Recommendation**: Ensure all input font sizes are >= 16px or add `font-size: 16px` to input focus states.

---

## BROWSER-SPECIFIC ISSUES

### iPhone Safari
1. **Safe Area Insets**: Fixed-position elements (AI assistant, cart button) don't account for iPhone notch/home indicator. Need `env(safe-area-inset-bottom)` padding.
2. **Input Zoom**: Inputs < 16px font size trigger auto-zoom on focus.
3. **Overscroll Bounce**: Modals and drawers may exhibit rubber-band scrolling that feels unnatural.
4. **100vh Issue**: `min-h-screen` uses 100vh which on Safari includes the URL bar height, causing content to be partially hidden behind browser chrome.
5. **Position Fixed + Keyboard**: When the keyboard opens, fixed-position elements (AI assistant) may overlap the input area.

### Android Chrome
1. **Select Element Styling**: Native `<select>` elements render differently than on iOS - dropdown appears as a popup menu vs. picker wheel.
2. **Back Button Navigation**: No handling for Android hardware back button when modals/drawers are open.
3. **Font Rendering**: Text at `text-[9px]` and `text-[10px]` may render differently and be less legible.

### Small-Screen Devices (320-375px)
1. **AI Assistant**: Overflows viewport (384px > 375px screen).
2. **Two-column grids**: Billing address and signup name fields are cramped.
3. **Button text truncation**: Some longer button labels ("Proceed to Checkout", "Resend Verification Email") may truncate.
4. **Gallery cards**: 2-column grid leaves ~150px per card, barely enough for overlay content.

---

## MOBILE PERFORMANCE AUDIT

### Page Load (Slow 3G Simulation)

| Concern | Details |
|---------|---------|
| **Gallery Images** | No `loading="lazy"`, no `srcset` for responsive sizes. All images load at full resolution regardless of display size |
| **Landing Page** | Loads 24 background images simultaneously + featured artwork images. On 3G, this could take 15-30 seconds |
| **Font Loading** | Google Fonts loaded via external CSS import (Inter + Open Sans). Blocks initial render. Consider `font-display: swap` |
| **Bundle Size** | Single SPA bundle. No route-based code splitting detected in production. All page code ships to every user |
| **Third-Party Scripts** | Replit dev banner script loads on all pages. Stripe.js loads on checkout page (good - conditional) |

### Image Optimization Recommendations

1. Add `loading="lazy"` to all `<img>` tags in gallery grids and artist portfolios
2. Use `srcset` with smaller thumbnails (200px, 400px) for mobile gallery grids
3. Set explicit `width` and `height` attributes to prevent layout shifts (CLS)
4. Consider WebP format with fallbacks
5. Reduce landing page background grid from 24 to 8 images on mobile

### Script Optimization Recommendations

1. Implement route-based code splitting with `React.lazy()` and `Suspense`
2. Defer non-critical scripts (Replit dev banner)
3. Consider preloading critical fonts with `<link rel="preload">`
4. Move Google Fonts to `<head>` with `font-display: swap`

---

## ACCESSIBILITY BASELINE

| Check | Status | Notes |
|-------|--------|-------|
| **Touch Targets (44x44px)** | PARTIAL | Most buttons OK, but media control buttons on gallery items (p-1.5, ~30px) are too small |
| **Color Contrast** | PARTIAL | White text on gradient overlays varies. `text-white/50` (~50% opacity) fails WCAG AA on most backgrounds |
| **Font Size Minimum** | FAIL | `text-[9px]` and `text-[10px]` used on featured artwork section. WCAG recommends 12px minimum |
| **Focus Indicators** | GOOD | shadcn components provide focus rings by default |
| **Screen Reader Labels** | GOOD | AI assistant has `sr-only` label. Most buttons have descriptive text or icons with titles |
| **Keyboard Navigation** | GOOD | Form elements are properly focusable. Enter key handlers on inputs |
| **Motion/Animation** | WARN | Gallery auto-shuffle every 4s has no `prefers-reduced-motion` check |

---

## PRIORITIZED FIX LIST

| # | Severity | Issue | Effort |
|---|----------|-------|--------|
| 1 | CRITICAL | AI Assistant overflows on small screens | Small |
| 2 | CRITICAL | Checkout billing grid breaks on mobile | Small |
| 3 | CRITICAL | Gallery category filters overflow | Medium |
| 4 | HIGH | Dashboard hover actions inaccessible on touch | Medium |
| 5 | HIGH | Signup name fields too narrow on mobile | Small |
| 6 | HIGH | Landing hero title too large on mobile | Small |
| 7 | HIGH | Mobile menu missing theme/notifications | Small |
| 8 | HIGH | Cart drawer items cramped | Small |
| 9 | HIGH | MediaUploader modal on mobile | Medium |
| 10 | MEDIUM | Gallery grid too dense on small phones | Small |
| 11 | MEDIUM | Featured thumbnails/text too small | Small |
| 12 | MEDIUM | Inconsistent select components | Small |
| 13 | MEDIUM | Enlarged overlay not mobile-friendly | Medium |
| 14 | LOW | Gallery images need lazy loading | Small |
| 15 | LOW | Landing background grid performance | Small |
| 16 | LOW | iOS Safari safe area insets | Small |
| 17 | LOW | Input zoom on iOS | Small |
