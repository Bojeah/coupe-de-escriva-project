# UI Audit

## API- and business-behavior-sensitive items (review first)

These are presentation-only error/message changes; no request payloads, endpoints, or business flows are proposed for Phase 2.

| File | Current user-visible behavior | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/utils/constants.ts` (`getApiErrorMessage`), `apps/coupe-frontend/src/components/AddPlayerModal.tsx`, `EditPlayerModal.tsx`, `AddMatchModal.tsx`, `AddLineUpModal.tsx`, `AddMatchStatsModal.tsx`, `AddPostModal.tsx` | Mutation errors are read from `error.data.message` and rendered as-is. Depending on the server response, the UI can expose raw server wording, codes, or implementation details; a missing message can also leave the alert empty. | Map response/status categories to plain, actionable UI copy (validation, auth, permission, not found, conflict, rate limit, server, timeout, offline); retain diagnostic details only in existing safe logging, not UI. | Confuses |
| `apps/coupe-frontend/src/store/slices/userSlice.ts`, `apps/coupe-frontend/src/pages/Auth/Login.tsx`, `SignUp.tsx` | Login/signup rejected actions preserve `action.error.message` and display it directly. Login copy is not guaranteed to be neutral, so it may reveal account state or technical details. | Use neutral login wording such as “Incorrect email or password” and a safe signup failure message with an appropriate next step; do not change auth request behavior. | Confuses |
| `apps/coupe-frontend/src/pages/Auth/RecoverPassword.tsx`, `ResetPassword.tsx` | Both success responses display the API-provided `data.msg`. The recovery screen therefore relies on server copy to avoid confirming whether an email exists; reset copy may also be technical. | Use fixed, neutral confirmation and reset-success copy that does not disclose account existence; use safe, actionable error copy. Keep API calls and outcomes unchanged. | Confuses |

## Audit scope and constraints

- Reviewed every route declared in `apps/coupe-frontend/src/App.tsx`, the associated page components, shared layout/navigation, shared page widgets, modal/form components, and rendered tables/data views.
- Preserve the existing theme, brand assets, typography, spacing rhythm, and layout identity. Contrast findings below are reports and suggested shades only; do not change colours without approval.
- `apps/coupe-frontend/src/pages/Media/PicturesPage.tsx` is a stub and is not currently registered as a route. The home gallery links to `/images` and `/images/:id`, neither of which is registered.

## Shared UI and accessibility findings

| File(s) | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/index.css` | Global `button:focus, a:focus` removes the outline, with no global visible `:focus-visible` replacement. Keyboard users can lose track of links and buttons. | Preserve the current visuals but add a consistent, clearly visible keyboard focus indicator to all interactive controls. | Blocks a task |
| `apps/coupe-frontend/src/components/PageLayout.tsx`, `AuthNavBar.tsx`, `Footer.tsx` | The shared layout and navigation are generic `div`s rather than named navigation/main landmarks; route titles are often styled `div`/`p` elements rather than headings. | Use semantic `header`, `nav`, `main`, and `footer` landmarks and a logical heading hierarchy without changing their styling. Set the current route with `aria-current`. | Confuses |
| `apps/coupe-frontend/src/components/AuthNavBar.tsx` | Sport choices are clickable `div`s, active state is visual-only, and the logo/most team marks are announced only as “Logo.” | Use keyboard-operable buttons for sport choices with an exposed selected state; provide meaningful image alternatives where informative and empty alternatives where decorative. | Blocks a task |
| `apps/coupe-frontend/src/components/PageLoader.tsx` | The spinner has a screen-reader “Loading...” status, but data views replace their content with a full-viewport spinner and do not consistently announce which content is loading. | Keep the shared loader, give it an appropriate live status and context, and use it within the affected view rather than obscuring the entire viewport. | Confuses |
| Shared styles and components: `index.css`, `AuthNavBar.tsx`, `Footer.tsx`, `AddItemErrorModal.tsx`, `AddItemSuccessModal.tsx`, `UserRegisterSuccessModal.tsx`, `NotFound.tsx`, page/card components | Several images use generic or inaccurate alternatives (“Logo”, “error404”, “Tiktok Icon”) and some status illustrations/previews have no `alt`. | Audit image purpose: describe informative content; set `alt=""` for decoration; correct social-link accessible names. | Confuses |
| `apps/coupe-frontend/src/components/Pagination.tsx` | Previous/next controls contain only chevron icons; page buttons do not announce the current page; there is no accessible name for the pagination group. | Add an accessible navigation label, explicit previous/next names, and `aria-current="page"` for the selected page. | Blocks a task |
| `apps/coupe-frontend/src/components/HighlightTile.tsx` | A video tile opens on mouse click on a `div`; it is not keyboard-operable or announced as an action. | Make the tile a real button with an accessible name and visible focus, preserving the existing thumbnail/card appearance. | Blocks a task |
| `apps/coupe-frontend/src/components/HomeHighlights.tsx`, `HomePosts.tsx`, `HomePictures.tsx` | Carousels autoplay, have no visible pause/stop control, and do not provide clear loading, empty, or error/retry feedback. | Use consistent accessible carousel controls, including pause/resume, and shared loading/empty/error states. | Confuses |
| `apps/coupe-frontend/src/components/ConfirmationModal.tsx` | Confirmation text is generic in the title and success/failure messages; the action is always “Confirm,” even for ending a match. The item (teams/match) is not named. | Name the match and consequence in the dialog and button; keep Cancel as the safe default focus; report the actual outcome in a clear status message. | Confuses |

## Routes and page-level findings

### `/` and `/home` — Landing and home

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Home/LandingPage.tsx` | The root route immediately redirects to `/home`; there is no meaningful landing content before navigation. | Keep the redirect behavior, but ensure the destination reports its loading/failure state. | Polish |
| `apps/coupe-frontend/src/pages/Home/HomePage.tsx` | Each lazy-loaded home section uses `fallback={null}`, so a slow section appears as a blank gap; the page has no page-level error/retry state. | Use the shared loader/section skeleton and make data failures and genuinely empty sections explicit. | Confuses |
| `apps/coupe-frontend/src/components/HeroSection.tsx` | The hero title and section labels are paragraphs, and the image is announced as “Logo.” | Use a semantic page heading and a descriptive alternative for the informative collage (or mark it decorative if redundant). | Confuses |
| `apps/coupe-frontend/src/components/HomeFixtures.tsx` | A failed or empty fixture request leaves the fixture area blank; “Type” is a paragraph separate from the dropdown rather than an associated control label. | Add shared loading, empty, and retryable error states; expose the dropdown’s accessible name. | Confuses |
| `apps/coupe-frontend/src/components/HomeStandings.tsx` | Loading deliberately renders an empty `div`; empty/error standings also appear blank. The standings rows are styled `div`s rather than a semantic table; movement is communicated by red/green arrows. | Show loading, empty, and retryable error states; use a table with proper headers; expose movement with text/accessible labels as well as visual cues. | Confuses |
| `apps/coupe-frontend/src/components/HomeTeams.tsx` | Team links contain images with the same generic alt (“Logo”) and no visible text name; the link’s accessible name is not the team name. | Give each link an accessible team name; treat a redundant logo as decorative. | Confuses |
| `apps/coupe-frontend/src/components/HomeHighlights.tsx`, `HomePosts.tsx`, `HomePictures.tsx` | Each “More…” link wraps a `div`, while cards rely on background images with no alternative text; empty results produce an unexplained blank carousel. | Use semantic link contents, accessible image treatment, and explicit empty/error states. | Confuses |
| `apps/coupe-frontend/src/components/HomePictures.tsx`, `apps/coupe-frontend/src/pages/Media/PicturesPage.tsx`, `apps/coupe-frontend/src/App.tsx` | “More Images” navigates to `/images`, and gallery items navigate to `/images/:id`; both routes fall through to 404. The registered Pictures page itself renders only `PicturesPage` and omits the shared layout. | Register and complete the intended gallery and detail routes (or remove/disable those links only with approval); use the shared layout and data states. | Blocks a task |

### `/login` — Login

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Auth/Login.tsx` | “Email” and “Password” are paragraphs, not labels associated with their inputs. Validation text has no `aria-describedby`/`aria-invalid`, inputs lack `name`/autocomplete, and errors are rendered without waiting for blur/submit. | Use the shared field/form components with labels, correct autocomplete, accessible inline errors, blur/submit validation, revalidation after correction, and first-error focus on submit. | Blocks a task |
| `apps/coupe-frontend/src/pages/Auth/Login.tsx` | The show/hide password and Google buttons are inside the form without `type="button"`; activating either can submit the login form. | Make non-submit actions explicit buttons that do not submit; preserve Enter-to-submit. | Blocks a task |
| `apps/coupe-frontend/src/pages/Auth/Login.tsx` | The password rules are not stated before typing; the password toggle has a small hit area; submitting removes “Login” and shows only a spinner. | State any applicable rules before input, use an adequately sized toggle, and announce/show “Signing in…” while disabling repeat submission. | Confuses |
| `apps/coupe-frontend/src/pages/Auth/Login.tsx` | Google sign-in errors are only sent to `console.log`; no visible next step is given. The login title is a paragraph rather than an `h1`. | Show a safe, plain-language error and use a semantic page heading. | Confuses |

### `/signup` — Sign up

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Auth/SignUp.tsx` | Field names are paragraphs, inputs lack associated labels, `name`, autocomplete, and accessible error links. Formik validates on each value change, so invalid feedback can appear on the first keystroke; submit does not focus the first invalid field. | Apply the shared form-field behavior: visible labels, correct types/autocomplete, validate on blur/submit then re-check after correction, link errors, and focus the first invalid field. | Blocks a task |
| `apps/coupe-frontend/src/pages/Auth/SignUp.tsx` | Password requirements are not stated before typing. Show/hide and Google buttons have no explicit button type inside the form and can submit it. | State password requirements in advance; make auxiliary buttons non-submit; retain paste and Enter submission. | Blocks a task |
| `apps/coupe-frontend/src/pages/Auth/SignUp.tsx` | Registration/Google failures do not consistently provide a visible, actionable message; submit progress is a spinner without a progress label. The page title is a paragraph. | Show a safe message and “Creating account…” progress state; use an `h1`. | Confuses |

### `/recover-password` — Recover password

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Auth/RecoverPassword.tsx` | The nested label is visible and functional, but the input has no autocomplete. API success copy is not guaranteed neutral (see API-sensitive items above); errors and success share an unannounced paragraph. | Use `autocomplete="email"`, a neutral non-enumerating confirmation, a status announcement, and safe actionable failure wording while keeping the entered email. | Confuses |
| `apps/coupe-frontend/src/pages/Auth/RecoverPassword.tsx` | The submit label changes to generic “Submitting…” without an announced operation-specific progress label. | Keep submission disabled and show/announce “Sending reset instructions…”. | Polish |

### `/reset-password` — Reset password

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Auth/ResetPassword.tsx` | The minimum length (`5`) and confirmation rule are not stated before typing. There is no show/hide control or password autocomplete; mismatch is only checked on submit and displayed as unlinked paragraph text. | State rules before input; add paste-friendly show/hide controls and `new-password` autocomplete; validate on blur/submit and after correction; link the inline error and focus it on submit. | Blocks a task |
| `apps/coupe-frontend/src/pages/Auth/ResetPassword.tsx` | The reset-link failure message is generic but lacks a recovery next step; success text comes directly from the API (see API-sensitive items above). | Use fixed safe success/error copy with a link to request a new reset email; keep the entered values on failure. | Confuses |

### `/matches` — Fixtures & results

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Matches/MatchesPage.tsx` | Season, gameweek, and type names are paragraphs not associated with their dropdowns. A missing/failed fixture or season request has no error/retry or empty state; loading only covers one request. | Use labelled shared controls and consistent loading, empty, and retryable error states for each data dependency. | Confuses |
| `apps/coupe-frontend/src/pages/Matches/MatchesPage.tsx` | Fixture cards have no enclosing semantic section heading/accessible link name beyond mixed child content; “Live” is additionally indicated with colour and a dot. | Expose a clear match link name and ensure live state is text, not colour alone. | Confuses |
| `apps/coupe-frontend/src/pages/Matches/MatchesPage.tsx` | Match cards have fixed horizontal content for team names/logos and are not confirmed at 360px. | Verify at 360px and allow names/cards to wrap without clipping or horizontal page overflow. | Polish |

### `/matches/:id` — Match details / recording

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Matches/MatchDetails.tsx` | A failed or not-found fixture leaves the content area blank after loading; player-query failures have no retry state. | Add shared not-found/error states and retry controls for fixture and player data. | Blocks a task |
| `apps/coupe-frontend/src/pages/Matches/MatchDetails.tsx` | “Line-Ups”/“Stats” and mobile home/away selectors are clickable `div`s; they cannot be used reliably by keyboard or expose selected state. | Use real buttons with tab/selected semantics and visible focus. | Blocks a task |
| `apps/coupe-frontend/src/pages/Matches/MatchDetails.tsx` | Admin recording actions and tab/team controls have hit areas below the required 44×44px match-screen target. | Keep existing layout but make every recording-screen target at least 44×44px. | Blocks a task |
| `apps/coupe-frontend/src/pages/Matches/MatchDetails.tsx` | “Live” and last-five-game outcome indicators depend on green/red and icons; some results have no visible W/D/L wording. Stats empty-state detection checks empty objects as if they were absent, leaving the view blank when there are no stats. | Pair status with visible text; render a real empty state based on whether entries exist; retain colour as supplemental information. | Confuses |
| `apps/coupe-frontend/src/pages/Matches/MatchDetails.tsx` | Match controls are crowded at narrow widths; team names are hidden below `sm`, so team identity is conveyed mainly by generic-alt logos. | Keep both team names available to assistive technology and verify the full recording view at 360px. | Confuses |
| `apps/coupe-frontend/src/components/ConfirmationModal.tsx` (used twice by this page) | Start/end confirmation does not name the two teams; both dialogs use “Confirm” and generic success/error copy. | Name the fixture and specific operation in the dialog, action, and outcome; keep Cancel as the safe choice/default focus. | Confuses |
| `apps/coupe-frontend/src/components/AddLineUpModal.tsx`, `AddMatchStatsModal.tsx` | “Add” is generic, and forms have the shared label/error/cancel-submit issues listed below. | Use outcome-specific labels (“Save lineup”, “Save match stats”) and shared accessible form behavior. | Confuses |

### `/players` — Players

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Players/PlayersPage.tsx` | Season/type/team captions are not associated with dropdowns. Failed requests and no matching players render a blank accordion; there is no retry or explicit empty state. | Use labelled shared controls and loading/empty/error/retry states. | Confuses |
| `apps/coupe-frontend/src/pages/Players/PlayersPage.tsx` | Admin edit is a clickable `div` containing only an edit icon; player avatars use generic alt text. | Use a real button with an accessible name (for example, “Edit [player]”) and meaningful/decorative image alternatives. | Blocks a task |
| `apps/coupe-frontend/src/pages/Players/PlayersPage.tsx` | Position captions and page title are paragraphs/`div`s styled as headings, not semantic headings. | Use a logical heading hierarchy without changing styling. | Confuses |

### `/standings` — Standings

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Standings/StandingsPage.tsx` | Standings headings and rows are `div`/`p` layouts rather than a table with column headers; statistic abbreviations are not programmatically connected to their legend. | Use a semantic, responsive table with scoped headers and accessible full metric names. | Confuses |
| `apps/coupe-frontend/src/pages/Standings/StandingsPage.tsx` | Error/empty states are absent. The loader appears only when both independent requests are loading; if one finishes first, the table can appear incomplete without status. | Track each request state and show shared loading, empty, and retryable error feedback. | Confuses |
| `apps/coupe-frontend/src/pages/Standings/StandingsPage.tsx` | Qualification and last-five indicators use green/red borders, fills, and tiny 20×20px markers; W/L/D is not visibly spelled out in the history. | Add text/accessible status labels in addition to colour and increase interactive targets if markers are actionable. | Confuses |
| `apps/coupe-frontend/src/pages/Standings/StandingsPage.tsx` | Header and rows have a fixed 46rem minimum width and require horizontal scrolling on a 360px screen. | Verify the scroller at 360px, keep it keyboard-accessible, and make column context clear while scrolling. | Polish |

### `/stats` — Stats

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Stats/StatsPage.tsx` | Season/type/stat captions are not associated with dropdowns; ranking rows are styled grid `div`s instead of a table. | Use labelled shared controls and a semantic responsive table. | Confuses |
| `apps/coupe-frontend/src/pages/Stats/StatsPage.tsx` | A no-results message exists, but fetch errors have no retry; the `selectedStat` heading is a generic `div`. | Add a retryable error state and semantic section/page headings. | Confuses |
| `apps/coupe-frontend/src/pages/Stats/StatsPage.tsx` | On narrow screens the team column disappears without an equivalent visible team name; team logos have generic alt text. | Retain team identity in the mobile row or expose it accessibly; make logos decorative when the name is present. | Confuses |

### `/teams` — Teams

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Teams/TeamsPage.tsx` | Team cards are links but their logos have only `alt="Logo"`; the title is a styled `div`. | Give each link a team-specific accessible name, mark redundant logos decorative, and use a semantic heading. | Confuses |

### `/teams/:name` — Team details

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Teams/TeamDetails.tsx` | Unknown teams immediately render bare “Team not found” outside the shared page layout, without a heading or way back. | Render a shared not-found state with a heading and recovery link in the page layout. | Blocks a task |
| `apps/coupe-frontend/src/pages/Teams/TeamDetails.tsx` | Squad/table/fixtures tabs are clickable `div`s; selected state is visual-only and unavailable to keyboard/screen-reader users. | Use semantic buttons/tabs with keyboard operation and exposed selected state. | Blocks a task |
| `apps/coupe-frontend/src/pages/Teams/TeamDetails.tsx` | Missing/failed player, standings, or fixture data has no explicit empty/error/retry state; several views stay blank. | Add shared loading, empty, and retryable error states for each section. | Confuses |
| `apps/coupe-frontend/src/pages/Teams/TeamDetails.tsx` | The table is a `div` layout; last-five results use colour/icons without visible W/L/D words. The 46rem table needs horizontal scrolling on mobile. | Use a semantic table, provide text result labels, and verify an accessible 360px scroller. | Confuses |

### `/videos` — Videos

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Media/VideosPage.tsx` | Empty data yields a blank grid; request failure has no retry; pagination remains visible even when there are no results. | Show shared loading, empty, and retryable error states; show pagination only when useful. | Confuses |
| `apps/coupe-frontend/src/components/HighlightTile.tsx`, `YoutubeModal.tsx` | Video tiles are not keyboard-operable; the modal has no visible heading, and its iframe title is the generic “YouTube Video.” | Use a real button; label the dialog with the video title and the iframe with that title; confirm focus is trapped and returned on close. | Blocks a task |

### `/posts` — News & stories

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Media/PostsPage.tsx` | Season caption is not associated with its dropdown; failed/empty posts appear as a blank card area; pagination can remain with no posts. | Add labelled controls and shared empty/error/retry behavior; only show useful pagination. | Confuses |
| `apps/coupe-frontend/src/pages/Media/PostsPage.tsx` | Post image is a CSS background with no accessible alternative; cards use paragraphs rather than a semantic heading and omit a stable accessible name. | Provide image alternatives and use a heading within each clearly named post link. | Confuses |
| `apps/coupe-frontend/src/components/AddPostModal.tsx` | Add-post dialog has unlabeled content editor and optional image field; errors are not linked to controls; Cancel can submit the form. See shared modal findings. | Use the shared field/form components, mark image optional, link errors, and make Cancel non-submit. | Blocks a task |

### `/posts/:id` — Post detail

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Media/PostPage.tsx` | A missing post or failed request leaves an empty detail page after the loader; no retry/back path is offered. | Add shared not-found/error states with retry and a return-to-posts link. | Blocks a task |
| `apps/coupe-frontend/src/pages/Media/PostPage.tsx` | The post title is a paragraph, and the lead image is a CSS background with no alternative text. | Use an `h1` and informative image alternative (or mark it decorative if redundant). | Confuses |

### `/fantasy` — Fantasy Coupe

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Fantasy-Coupe/FantasyCoupePage.tsx` | The page says “Fantasy Coupe Coming Soon...” in low-contrast gray and offers no next step or heading structure. | Keep the coming-soon message, give it a semantic heading, provide an approved next step, and use an approved accessible text shade. | Polish |

### `/table-predictor` — Table Predictor

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Table-Predictor/TablePredictorPage.tsx` | The routed page displays only the development placeholder “TablePredictorPage.” | Replace the placeholder with an approved user-facing availability/empty state or the intended predictor interface. | Blocks a task |

### `*` — Not found

| File | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/pages/Errors/NotFound.tsx` | The error message is a paragraph rather than the page heading; the image alternative is the filename-like “error404.” | Use an `h1` and a meaningful image alternative (or empty alt if decorative). | Confuses |
| `apps/coupe-frontend/src/pages/Errors/NotFound.tsx` | Buttons are real controls with 48px minimum height, but their focus outline is suppressed by the global CSS. | Restore a visible keyboard focus indicator through the shared focus treatment. | Blocks a task |

## Forms and dialogs (shared findings by component)

The following common findings apply to each named form unless the page-specific section above identifies an additional issue.

| Component/file | What the user sees now | Proposed fix | Severity |
|---|---|---|---|
| `apps/coupe-frontend/src/components/AddPlayerModal.tsx`, `EditPlayerModal.tsx`, `AddMatchModal.tsx`, `AddLineUpModal.tsx`, `AddMatchStatsModal.tsx`, `AddPostModal.tsx` | Field captions are `div`s, not labels associated with input IDs. Validation text is rendered without `aria-describedby`/`aria-invalid`, touched-state behavior, or first-invalid focus. Formik value changes trigger validation while typing. | Build on shared input/form-field components with visible labels, correct IDs/types/input modes/autocomplete, blur/submit validation, correction re-checks, linked inline errors, and first-invalid focus. | Blocks a task |
| Same six modal forms | Every Cancel control is a `<button>` inside a form without `type="button"`; the browser treats it as submit. | Make Cancel a non-submit action and test each modal with keyboard and mouse. | Blocks a task |
| Same six modal forms | Submit buttons display only a spinner while sending; copy stays “Add”/“Edit,” and duplicate sends are prevented only in some components. | Disable consistently while pending, announce operation-specific progress, and prevent repeat submission. | Confuses |
| `AddPlayerModal.tsx`, `EditPlayerModal.tsx` | Profile image is optional but not marked optional; preview images have no alternative text. | Mark optional fields explicitly and give previews appropriate alt treatment. | Confuses |
| `EditPlayerModal.tsx` | The team `<select>` receives a formatted team name as its value, but its `<option>` values are team IDs; the disabled control can appear blank even when a team exists. | Display the selected option using the matching team ID while preserving the existing disabled/editability rule. | Confuses |
| `AddMatchModal.tsx` | Sport and division validation messages are rendered from `errors.season`, so the user can see the wrong field’s error under those selectors. | Associate each control with its own validation message; link and announce it. | Confuses |
| `AddMatchModal.tsx` | Season, sport, division, home/away team, and gameweek selectors lack explicit placeholder/required/selected values; the date caption is not a label. | Use labelled, correctly initialized shared controls with appropriate required state; retain date input type. | Confuses |
| `AddLineUpModal.tsx` | Each player checkbox has no associated label; the table headers do not specify column scope; no empty-player state is shown. | Name each checkbox with the player, add scoped table headers, and show an explicit no-players state. | Blocks a task |
| `AddMatchStatsModal.tsx` | Number input uses no `inputMode` or step guidance; all selectors and error messages have the common association issues. | Use a numeric input mode and clearly communicate accepted number format before entry. | Confuses |
| `AddPostModal.tsx` | “content*” is a lowercase `div`; the rich-text editor has no associated accessible label/error; the image field is optional but unmarked and its preview has no alt. | Label the editor and image field, mark image optional, and link validation feedback. | Blocks a task |
| `apps/coupe-frontend/src/components/AddItemErrorModal.tsx`, `AddItemSuccessModal.tsx` | Status dialogs have empty modal headers, no meaningful dialog title, generic “Oops!/Congrats!” copy, and status images without alt handling. The error dialog does not tell users how to recover. | Use the shared dialog/status pattern with a descriptive heading, actionable plain wording, outcome-specific success copy, and correct image alternatives. | Confuses |
| `apps/coupe-frontend/src/components/UserRegisterSuccessModal.tsx` | Verification dialog has an empty header and unlabeled image; it has no explicit semantic title for assistive technology. | Give the dialog a visible/accessible heading and mark the illustration informative or decorative. | Confuses |
| `apps/coupe-frontend/src/components/YoutubeModal.tsx` | Video dialog has no visible dialog heading or contextual close name. | Label the dialog from the video title and retain a clearly named close control with focus return. | Confuses |

## Contrast findings (report only; no colour changes made)

Measured against white from the existing styles:

| Existing value and use | Measured ratio | Requirement | Suggested shade to review (approval required) |
|---|---:|---:|---|
| `#888C90` for body/small text in `AuthNavBar.tsx`, `PlayersPage.tsx`, `TeamDetails.tsx`, `PostPage.tsx`, `StandingsPage.tsx`, `MatchDetails.tsx`, `StatsPage.tsx` | 3.39:1 | 4.5:1 for normal text | `#767676` or darker |
| `#D9D9D9` borders used for controls/cards throughout shared and page components | 1.41:1 | 3:1 for control boundaries | `#767676` or darker for the relevant boundary |
| `#1179FF` (`custom-primary-1`) with white button text | 4.04:1 | 4.5:1 for normal-size button text | `#0D66D0` or darker |
| `text-gray-400` in `FantasyCoupePage.tsx` on white | Low-contrast gray; normal text does not meet 4.5:1 | 4.5:1 for normal text | `#767676` or darker |

## Runtime and 360px verification notes

- Started the frontend at `http://127.0.0.1:5173` and set the browser viewport to 360×800.
- The local backend at `http://localhost:3000` was unavailable (`ERR_CONNECTION_REFUSED`), so live-data, mutation, and server-error states could not be exercised. The local browser page did not expose rendered body text during this check; responsive findings above are primarily source-based and should be confirmed after the backend/test data is available.
- The 360px requirement remains to be verified for every routed page and each dialog/table state after approval; do not treat the absence of page-level horizontal overflow in the empty local shell as a responsive pass.

## Phase 2 implementation status

The approved work added shared `Button`, `Input`, `FormField`, `FocusFirstError`, `Dialog`, `Toast`, `EmptyState`, and `RequestError` components; safe status-based API copy; accessible auth validation; and updates to shared navigation, loading, pagination, status dialogs, media pages, match details, and data states on matches, players, standings, stats, and team details. The image gallery routes were registered. FormField and shared button behavior were also applied to the lineup and match-stats dialogs. No theme colours were changed.

The following audited work remains incomplete and must not be considered verified as fixed:

- Full field-by-field shared FormField/Input integration, blur/submit/correction validation, linked errors, and first-invalid focus for `AddPlayerModal.tsx`, `EditPlayerModal.tsx`, `AddMatchModal.tsx`, and `AddPostModal.tsx`.
- Semantic table conversion and 360px keyboard/responsive checks for standings, stats, team details, and other custom data grids; the current fixed-width layouts still need review.
- Carousel pause/resume controls and a complete audit of every home widget's loading/empty/error/retry behavior.
- Remaining audit-listed alt text, page heading, mobile overflow, and dialog focus-trap/return-focus checks across all routes and modal states.
- Manual visual verification at 360px for every page, form, modal, and table. The backend/browser limitation above prevented meaningful runtime coverage.
- Contrast failures remain as reported above. Suggested shades are not approved and were not applied.

Validation after the implementation changes: `npm run build -w coupe-frontend`, `npm test -w coupe-frontend`, and `npm run lint -w coupe-frontend` passed. The build still reports the existing Tailwind safelist and large-chunk warnings.
