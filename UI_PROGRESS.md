# UI Audit Fix Progress

Tracking Phase 2 work one component/page at a time. No theme colours changed (contrast fixes remain pending user approval).

## Baseline & half-edit fixes
- [x] Fix misplaced/duplicate hint paragraphs in `AddPlayerModal.tsx` and `EditPlayerModal.tsx`
- [x] Audit baseline passes `tsc --noEmit`, `lint`, `build`, and `test`

## Shared components & status dialogs
- [x] `Toast.tsx` / `AddItemSuccessModal.tsx` — prevent success toast unmounting when parent modal closes
- [x] `ConfirmationModal.tsx` — default focus on Cancel, progress label on confirm button, safe error copy
- [x] `Footer.tsx` — meaningful logo alt text
- [x] `HeroSection.tsx` — semantic heading & meaningful collage alt text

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
- [x] `AddMatchStatsModal.tsx` — conditional `aria-describedby`, `getApiErrorMessage`, lift success toast

## Standalone & simple pages
- [x] `NotFound.tsx` — semantic `h1`, meaningful alt text, preserve `:focus-visible` outlines
- [x] `FantasyCoupePage.tsx` — semantic `h1` and next-step link (colour unchanged pending approval)
- [x] `TeamsPage.tsx` — semantic `h1`, accessible link names, decorative logo `alt=""`

## Home page & widgets
- [x] `HomePage.tsx` — section `Suspense` fallbacks using `PageLoader`
- [x] `HomeFixtures.tsx` — loading/empty/error/retry, label association, logo alt, live text
- [x] `HomeStandings.tsx` — loading/empty/error/retry, label association, semantic table, movement labels
- [x] `HomeTeams.tsx` — heading, accessible link names, decorative logo `alt=""`
- [x] `HomeHighlights.tsx` — heading, semantic link, carousel pause/resume, loading/empty/error/retry
- [x] `HomePosts.tsx` — heading, semantic link, image alt, carousel pause/resume, loading/empty/error/retry
- [x] `HomePictures.tsx` — heading, label association, image alt, carousel pause/resume, loading/empty/error/retry, slide key

## Data & table pages
- [x] `StandingsPage.tsx` — semantic table, scoped headers, full metric labels, visible W/D/L text, keyboard scroller, loading states
- [x] `StatsPage.tsx` — semantic table, heading for selected stat, mobile team name, decorative logo `alt=""`
- [x] `TeamDetails.tsx` — semantic table, visible W/D/L text, check tabs/states

## Live 360px browser pass fixes
- [x] `index.css` — ensure `:focus-visible` ring is not overridden by Flowbite `focus:outline-none`
- [x] `AuthNavBar.tsx` — label mobile hamburger button and eliminate `button > a` nesting
- [x] `Login.tsx` — add `<main>`, prevent 360px Remember Me / Forgot Password collision, fix typo
- [x] `SignUp.tsx` — add `<main>` landmark
- [x] `ResetPassword.tsx` — pad password toggle, style disabled submit button, differentiate confirm toggle label
- [x] `MatchesPage.tsx` — keep `<h1>` visible when `RequestError` renders
- [x] `StatsPage.tsx` — keep `<h1>` visible when `RequestError` renders
- [x] `PlayersPage.tsx` — keep `<h1>` visible when `RequestError` renders
- [x] `PicturesPage.tsx` — keep `<h1>` visible when `RequestError` renders
- [x] `TeamDetails.tsx` — keep `<h1>` visible on `RequestError` and avoid duplicate `Team not found` heading

## Still pending approval / runtime environment
- [ ] Palette/contrast changes (`#888C90`, `#D9D9D9` borders, `#1179FF`, `text-gray-400`) — awaiting user approval
- [x] Live 360×800 browser pass completed across all 17 routes (zero horizontal overflow; all live-pass findings fixed; live-data table/modal states still require running backend with CORS/seed data)
