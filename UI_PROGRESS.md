# UI Audit Fix Progress

Tracking Phase 2 work one component/page at a time. No theme colours changed (contrast fixes remain pending user approval).

## Baseline & half-edit fixes
- [x] Fix misplaced/duplicate hint paragraphs in `AddPlayerModal.tsx` and `EditPlayerModal.tsx`
- [x] Audit baseline passes `tsc --noEmit`, `lint`, `build`, and `test`

## Shared components & status dialogs
- [x] `Toast.tsx` / `AddItemSuccessModal.tsx` — prevent success toast unmounting when parent modal closes
- [x] `ConfirmationModal.tsx` — default focus on Cancel, progress label on confirm button, safe error copy
- [ ] `Footer.tsx` — meaningful logo alt text
- [ ] `HeroSection.tsx` — semantic heading & meaningful collage alt text

## Auth pages
- [x] `Login.tsx` — `noValidate`, conditional `aria-describedby`, `Button` progress label
- [x] `SignUp.tsx` — `noValidate`, conditional `aria-describedby`, `Button` progress label
- [x] `RecoverPassword.tsx` — accurate `role="status"` vs `role="alert"` on fallback message

## Admin modal forms
- [x] `AddPlayerModal.tsx` — migrate to `FormField` & `Button`, lift success toast out of dialog
- [x] `EditPlayerModal.tsx` — migrate to `FormField` & `Button`, fix season select value & image preview, lift success toast
- [x] `AddMatchModal.tsx` — migrate to `FormField` & `Button`, lift success toast
- [x] `AddPostModal.tsx` — add `noValidate`, migrate to `Button`, lift success toast
- [x] `AddLineUpModal.tsx` — conditional `aria-describedby`, `getApiErrorMessage`, lift success toast
- [ ] `AddMatchStatsModal.tsx` — conditional `aria-describedby`, `getApiErrorMessage`, lift success toast

## Standalone & simple pages
- [ ] `NotFound.tsx` — semantic `h1`, meaningful alt text, preserve `:focus-visible` outlines
- [ ] `FantasyCoupePage.tsx` — semantic `h1` and next-step link (colour unchanged pending approval)
- [ ] `TeamsPage.tsx` — semantic `h1`, accessible link names, decorative logo `alt=""`

## Home page & widgets
- [ ] `HomePage.tsx` — section `Suspense` fallbacks using `PageLoader`
- [ ] `HomeFixtures.tsx` — loading/empty/error/retry, label association, logo alt, live text
- [ ] `HomeStandings.tsx` — loading/empty/error/retry, label association, semantic table, movement labels
- [ ] `HomeTeams.tsx` — heading, accessible link names, decorative logo `alt=""`
- [ ] `HomeHighlights.tsx` — heading, semantic link, carousel pause/resume, loading/empty/error/retry
- [ ] `HomePosts.tsx` — heading, semantic link, image alt, carousel pause/resume, loading/empty/error/retry
- [ ] `HomePictures.tsx` — heading, label association, image alt, carousel pause/resume, loading/empty/error/retry, slide key

## Data & table pages
- [ ] `StandingsPage.tsx` — semantic table, scoped headers, full metric labels, visible W/D/L text, keyboard scroller, loading states
- [ ] `StatsPage.tsx` — semantic table, heading for selected stat, mobile team name, decorative logo `alt=""`
- [ ] `TeamDetails.tsx` — semantic table, visible W/D/L text, check tabs/states

## Still pending approval / runtime environment
- [ ] Palette/contrast changes (`#888C90`, `#D9D9D9` borders, `#1179FF`, `text-gray-400`) — awaiting user approval
- [ ] Live 360px visual/keyboard & dialog focus-trap verification across all routes (requires running backend/seed data)
