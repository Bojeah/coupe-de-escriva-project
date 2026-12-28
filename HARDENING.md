# Security & Reliability Hardening Plan

This document audits the current codebase in `apps/coupe-backend`, `apps/coupe-frontend`, and `.github/workflows` before adding new features (such as fantasy).

## Execution Order (One Branch and PR per Item)

- **Item 0:** Back up the database and test a restore (prerequisite operational step before any DB migration).
- **Item 1:** Fix `PUT /user` mass assignment / privilege escalation at the route level.
- **Item 2:** Fix Google auth hardcoded shared password + access-token `aud` check + dry-run migration.
- **Item 3+:** Remaining items in risk order below (codes, authorization guards, DTO/param validation, frontend API URL, rate limiting, secrets/XSS, CI/tests).

---

## 1. Documentation vs. Current Code (`FANTASY_CONTEXT.md` & `UI_PROGRESS.md`)

Both documents are mostly aligned with the current checkout, with the following gaps/drift observed:

- **`FANTASY_CONTEXT.md` gaps:**
  - **Privilege escalation via `PUT /user`:** `FANTASY_CONTEXT.md` notes that `ValidationPipe` lacks `whitelist`/`forbidNonWhitelisted`, but does not call out that `PUT /user` (`UserController.updateUser` + `UpdateUserDto` + `UserService.updateUserProflie`) passes the un-whitelisted request body directly into `userModel.updateOne({ _id: user._id }, data)`, allowing any authenticated user to set `roles: ['admin']` or `isBanned: false`.
  - **`RolesGuard` also skips `isBanned`:** `FANTASY_CONTEXT.md` notes `VerifyLogin` does not reject `isBanned` users; `RolesGuard` (`apps/coupe-backend/src/middleware/authorization/guards/roles.guard.ts`) has the same omission.
  - **Hardcoded frontend URL in two places:** Beyond `apps/coupe-frontend/src/store/slices/appSlice.ts`, `proxyAddress` in `apps/coupe-frontend/src/utils/constants.ts` is also hardcoded to `http://localhost:3000` and used by `userSlice.ts`, `RecoverPassword.tsx`, and `ResetPassword.tsx`.
  - **Test baseline verified:** `npm run test:ci` currently passes (`coupe-backend`: 19 suites / 26 tests; `coupe-frontend`: 1 file / 3 tests).
- **`UI_PROGRESS.md` drift:**
  - `apps/coupe-frontend/src/pages/Media/PicturesPage.tsx` is still completely commented out and unrouted in `App.tsx`, despite being listed as fixed in the live browser pass checklist.
  - Palette/contrast items remain unchecked and pending approval, as stated.

---

## 2. Hardening Findings (Ordered by Execution / Risk)

### ITEM 0 (Prerequisite): Database Backups & Restore Verification

- **Files:** Repository root / deployment configuration (currently absent)
- **Issue:**
  - No MongoDB backup scripts, automated snapshot policy, or restore runbook exist in the repo.
  - Multi-document mutations (e.g., match stats + player stats + standings) run without MongoDB transactions.
- **Fix:**
  1. Enable automated daily backups + Point-in-Time Recovery (PITR) on MongoDB Atlas (or a scheduled `mongodump --gzip --archive` job to encrypted off-site storage with retention).
  2. Document and test a restore procedure before running any Item 2 user/password migration, and re-test quarterly.
- **How to Verify:**
  - Perform a test restore into a staging database and verify collection counts and indexes match production.

---

### ITEM 1 (CRITICAL): Mass Assignment & Privilege Escalation on `PUT /user`

- **Files:**
  - `apps/coupe-backend/src/modules/users/users.controller.ts` (`updateUser`)
  - `apps/coupe-backend/src/modules/users/dto/create-user.dto.ts` (`UpdateUserDto`)
  - `apps/coupe-backend/src/modules/users/users.service.ts` (`updateUserProflie`)
- **Issue:**
  - `PUT /user` accepts `UpdateUserDto` (`PartialType(CreateUserDto)`) and passes the raw body directly into `this.userModel.updateOne({ _id: user._id }, data)`.
  - Because `ValidationPipe()` in `main.ts` has no `whitelist` or `forbidNonWhitelisted`, any authenticated `user` can send `{"roles": ["admin"], "isVerified": true, "isBanned": false}` to `PUT /user` and promote themselves to `admin`, or send `password` to overwrite their hash with plaintext, or send MongoDB `$`-operators.
- **Fix:**
  1. **Fix at the route (`PUT /user`), NOT globally:** Attach `@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))` directly to `updateUser` in `users.controller.ts`.
     - *Why not global yet:* DTOs such as `apps/coupe-backend/src/modules/matches/dto/create-match.dto.ts` have no `class-validator` decorators; enabling global `whitelist: true` now would strip every field and reject every match write. Enable global `whitelist`/`forbidNonWhitelisted` only in Item 5 after all DTOs are decorated and tested.
  2. Replace `UpdateUserDto` with an explicit allowlisted class containing only safe profile fields (`firstname`, `lastname`, `profileImage`) with `@IsOptional()` and `@IsString()`.
  3. In `UserService.updateUserProflie`, explicitly pick only `{ firstname, lastname, profileImage }` (filtering out `undefined`) and wrap in `{ $set: updates }` so no extra fields or Mongo operators can ever reach `updateOne`.
- **How to Verify:**
  - Unit + e2e/controller tests:
    - Valid `PUT /user` with `{ firstname, lastname, profileImage }` succeeds and only updates those fields via `$set`.
    - `PUT /user` with `{"roles": ["admin"]}`, `{"password": "hacked"}`, `{"isVerified": true}`, `{"isBanned": false}`, or `{"$set": {"roles": ["admin"]}}` is rejected with `400 Bad Request` and never reaches `updateOne`.

---

### ITEM 2 (CRITICAL): Hardcoded Shared Password for Google Sign-Up & Login

- **Files:**
  - `apps/coupe-backend/src/modules/users/users.service.ts` (`loginWithGoogle`, `login`)
  - `apps/coupe-backend/src/modules/users/schemas/user.schema.ts`
  - Migration script (to be added under `apps/coupe-backend/src/scripts/` or `scripts/`)
- **Issue:**
  - `loginWithGoogle` creates new Google users with `password: 'GeneralPassword123'` and then authenticates **every** Google sign-in by calling `this.login({ email, password: 'GeneralPassword123' }, userData)`.
  - Anyone who knows `'GeneralPassword123'` (visible in source) can log into any Google-created account via `POST /user/login`, including any Google user later granted `admin`.
  - Conversely, if an existing email/password user signs in with Google using the same email, `loginWithGoogle` fails because their bcrypt hash does not match `'GeneralPassword123'`.
  - Additionally, `loginWithGoogle` calls `https://www.googleapis.com/oauth2/v1/userinfo` without verifying the access token's `aud` (audience) or `verified_email`.
- **Fix:**
  1. Add `authProvider` (or `authProviders: ('local' | 'google')[]`) and optional `googleId` to `User` schema (`user.schema.ts`); make `password` optional (`password?: string`).
  2. Extract a `generateJwt(user)` helper in `UserService` so `loginWithGoogle` issues a JWT directly after verifying the Google access token, without calling `bcrypt.compare` against a dummy password.
  3. In `login()` (local email/password), reject accounts where `!user.password` with `'Invalid credentials'` before calling `bcrypt.compare`.
  4. **Verify Google access token `aud` via `tokeninfo` (not `verifyIdToken`):** Because the frontend sends a Google OAuth **access token**, call Google's `tokeninfo` endpoint (`https://oauth2.googleapis.com/tokeninfo?access_token=...`) and assert `aud === GOOGLE_CLIENT_ID` (and `verified_email === true` / `email_verified === 'true'`) before trusting the user profile.
  5. **Linking Google to an existing unverified local account:** If a user record already exists for that email with `isVerified: false`, **remove its `password` (`$unset: { password: "" }`)** when marking `isVerified: true` via Google, because someone else may have pre-registered that email before the rightful owner signed in with Google.
- **What to Do About Existing Google Accounts with the Shared Password:**
  1. **Prerequisite:** Complete Item 0 (DB backup + tested restore).
  2. **Run a one-time migration script with `--dry-run` support:**
     - `--dry-run` mode scans `users` with a non-empty `password`, checks `bcrypt.compare('GeneralPassword123', user.password)`, and logs the count and affected IDs/roles without modifying any documents.
     - Apply mode (`--apply`) unsets `password` (`$unset: { password: "" }`) and sets `authProvider: 'google'` for every matching account.
  3. **Rotate `JWT_SECRET`** after deploying the fix so any tokens previously obtained via the shared password are invalidated.
  4. **Audit existing admin/privileged accounts** in the `users` collection and `logs/` for any unexpected logins.
  5. **User communication (if needed):** Affected users can still sign in with Google seamlessly; if any want email/password login, direct them to the password-reset flow (`POST /user/request-password`) to set a unique password.
- **How to Verify:**
  - Unit tests:
    - `loginWithGoogle` rejects tokens whose `tokeninfo.aud !== GOOGLE_CLIENT_ID` or where `email_verified` is false.
    - `POST /user/login` with `'GeneralPassword123'` against a Google-created user returns `400/401` (`Invalid credentials`).
    - Linking Google to an unverified local account unsets `password` and sets `isVerified: true`.
    - Migration script `--dry-run` makes zero DB writes; apply mode leaves `0` users matching `'GeneralPassword123'`.

---

### ITEM 3 (HIGH): Weak / Predictable Password Reset & Email Verification Tokens

- **Files:**
  - `apps/coupe-backend/src/modules/users/users.service.ts` (`createUserEmailToken`, `verifyEmailToken`, `createForgotPasswordCode`, `verifyResetPasswordCode`, `updateUserPassword`, `createRandomPassword`)
  - `apps/coupe-backend/src/modules/users/schemas/passwordRecover.schema.ts`
  - `apps/coupe-backend/src/modules/users/schemas/userEmailVerification.schema.ts`
- **Audit of Hand-Typed Codes vs. Link Tokens:**
  - Checked `apps/coupe-backend/src/modules/mail/templates/emailVerification.hbs`, `updatePassword.hbs`, and `apps/coupe-frontend/src/pages/Auth/ResetPassword.tsx`: **both** email verification and password reset currently use clickable email links (`{{url}}` / `searchParams`), not hand-typed codes.
- **Issue:**
  - `Math.random()` (non-cryptographic PRNG) is used for email verification tokens (line 154), password reset codes (line 268, ~900,000 possibilities), and `createRandomPassword` (line 475).
  - Plaintext tokens are stored in MongoDB and `updateUserPassword` clears the record by setting `code: ''` rather than deleting it.
- **Fix:**
  1. For link-based flows (current email verification & password reset), replace `Math.random()` with `crypto.randomBytes(32).toString('hex')` (256-bit CSPRNG token).
  2. If any future flow introduces a short code that users type by hand (e.g., 6-digit OTP), generate it with `crypto.randomInt(100000, 1000000)`, enforce a short expiry (e.g., 10–15 min), and enforce a strict attempt limit (e.g., max 5 failed attempts before invalidating).
  3. Store only the **SHA-256 hash** of tokens/codes in `PasswordRecover` / `UserEmailVerification`, add a MongoDB TTL `expiresAt` index, and `deleteOne` on single use.
  4. Avoid echoing `email` in `POST /user/request-password` responses and return the same generic `200` message regardless of whether the email exists or is within the 2-minute cooldown (fixes user enumeration).
- **How to Verify:**
  - Unit tests verifying link tokens are >= 64 hex chars, stored hashed in DB, rejected after expiry, and deleted after single use.

---

### ITEM 4 (HIGH): Authorization Guard Gaps (`isBanned`, Redundant Queries, Unverified Logins)

- **Files:**
  - `apps/coupe-backend/src/middleware/authorization/verifylogin.strategy.ts`
  - `apps/coupe-backend/src/middleware/authorization/guards/roles.guard.ts`
  - `apps/coupe-backend/src/middleware/authorization/CheckTokenExpiryGuard.ts`
  - All write endpoints across `apps/coupe-backend/src/modules/*/*.controller.ts`
- **Current Write-Endpoint Audit:**
  - `MatchesController` (`fixture-results`): All 8 write routes (`POST`, `PUT /result/:id`, `PATCH /end-game/:id`, `PUT /stats/:id`, `PUT /lineup/:id`, `PUT :id/substitute`, `PUT :id`, `DELETE :id`) enforce `@UseGuards(VerifyLogin, RolesGuard)` + `@Roles(Role.Admin)`.
  - `PlayersController`, `TeamsController`, `StandingsController`, `SeasonsController`, `PostsController`, `VideosController`: All `POST`, `PUT`, `PATCH`, `DELETE` routes enforce `@UseGuards(VerifyLogin, RolesGuard)` + `@Roles(Role.Admin)`.
  - `UserController`: `PUT /user` enforces `@UseGuards(VerifyLogin)` (self-update, fixed in Item 1); auth routes are intentionally public.
- **Issues:**
  1. Neither `VerifyLogin` nor `RolesGuard` checks `user.isBanned`. A banned user (or banned admin) retains full access until JWT expiry.
  2. Stacking `@UseGuards(VerifyLogin, RolesGuard)` verifies the JWT and queries `users` twice on every admin request.
  3. `CheckTokenExpiryGuard.ts` is unused and reads cookies that are never issued.
  4. `POST /user/login` issues a JWT even when `user.isVerified === false`.
- **Fix:**
  1. Reject `user.isBanned === true` with `ForbiddenException` in both `VerifyLogin` and `RolesGuard`.
  2. Short-circuit `RolesGuard` to reuse `request.user` if `VerifyLogin` already populated it.
  3. **Do NOT block unverified logins yet:** Before deciding whether to enforce `isVerified: true` on login, run a read-only DB query to report how many existing users have `isVerified: false` and would be locked out.
  4. Remove unused `CheckTokenExpiryGuard.ts`.
- **How to Verify:**
  - Add unit tests in `authorization.guards.spec.ts` asserting `VerifyLogin` and `RolesGuard` reject a valid JWT when `isBanned: true`.

---

### ITEM 5 (HIGH): Missing Input Validation on Remaining DTOs and Route Parameters

- **Files:**
  - `apps/coupe-backend/src/main.ts`
  - `apps/coupe-backend/src/modules/matches/dto/create-match.dto.ts`
  - `apps/coupe-backend/src/modules/players/dto/create-player.dto.ts`
  - `apps/coupe-backend/src/modules/standings/dto/create-standing.dto.ts`
  - `apps/coupe-backend/src/modules/standings/standings.controller.ts` (`PATCH /standings/:id`)
  - `apps/coupe-backend/src/modules/teams/dto/create-team.dto.ts`
  - `apps/coupe-backend/src/modules/users/dto/create-user.dto.ts`
  - `apps/coupe-backend/src/modules/users/users.controller.ts` (`loginWithGoogle`)
- **Issues:**
  - `create-match.dto.ts` has **zero** `class-validator` decorators on `FixtureResultDto`, `FixtureDto`, `TeamLineupDto`, `PlayerLineupDto`, `SubstitutionDto`, or `UpdateStatsDto`.
  - `create-player.dto.ts` leaves `playerNumber`, `season`, `team`, and nested `stats` unvalidated.
  - `create-standing.dto.ts` leaves `season` unvalidated and uses `@ValidateNested()` on `metrics` without a class/`@Type()`, making nested validation a no-op; `PATCH /standings/:id` uses `StandingDto` instead of `UpdateStandingDto`.
  - `create-team.dto.ts` uses `@IsString()` instead of `@IsEnum(Sports)` / `@IsEnum(Division)`.
  - `create-user.dto.ts` does not enforce `password === cpassword` on `CreateUserDto`, allows 5-char passwords, lacks `@IsMongoId()` on `ChangePasswordDto.id`, and `loginWithGoogle` uses an inline `{ accessToken: string }` type with no DTO validation.
  - Route params (`:id`, `:seasonId`, `:teamId`) are unvalidated strings (only `:limit` uses `ParseIntPipe`), leading to Mongoose `CastError` 500s on malformed IDs.
- **Fix:**
  1. Add full `class-validator` + `class-transformer` decorators (`@IsMongoId`, `@IsEnum`, `@IsNumber`, `@Min`, `@IsBoolean`, `@IsDateString`, `@ValidateNested`, `@Type`) to **all** DTOs, plus a `GoogleLoginDto` class.
  2. Add a reusable `ParseObjectIdPipe` for `:id` / `:seasonId` / `:teamId` params and use `UpdateStandingDto` on `PATCH /standings/:id`.
  3. Increase minimum password length (e.g., `>= 8`) and validate `password === cpassword` in `CreateUserDto`.
  4. **Only after all DTOs are decorated and tested**, enable `whitelist: true, forbidNonWhitelisted: true, transform: true` on the global `ValidationPipe` in `main.ts`.
- **How to Verify:**
  - Send valid match/player/standing/team/user payloads and confirm all existing workflows pass; send malformed payloads (unknown fields, invalid ObjectIds, non-enum sports, negative scores/stats) and confirm `400 Bad Request` rather than `500` or silent persistence.

---

### ITEM 6 (HIGH): Hardcoded Frontend API URL (`http://localhost:3000`) & Endpoint Drift

- **Files:**
  - `apps/coupe-frontend/src/store/slices/appSlice.ts` (line 28)
  - `apps/coupe-frontend/src/utils/constants.ts` (line 11: `proxyAddress`)
  - `apps/coupe-frontend/src/store/slices/userSlice.ts`
  - `apps/coupe-frontend/src/pages/Auth/RecoverPassword.tsx`
  - `apps/coupe-frontend/src/pages/Auth/ResetPassword.tsx`
  - `apps/coupe-frontend/vite.config.ts`
  - `apps/coupe-frontend/.env.example`
- **Issue:**
  - Both `appSlice.ts` and `constants.ts` hardcode `http://localhost:3000`, bypassing `vite.config.ts`'s `/backend` proxy and breaking any deployed production build.
  - Endpoint drift also exists between `appSlice.ts` and backend controllers (`/players/:seasonId` vs `/players/season/:seasonId`, `PATCH /players/update/:id` vs `PUT /players/:id`, `PUT /standings/:id` vs `PATCH /standings/:id`, and unimplemented `/pictures` endpoints).
- **Fix:**
  1. Create a single `getApiBaseUrl()` helper (e.g., `src/config/api.ts`) reading `import.meta.env.VITE_API_BASE_URL`, defaulting to `"/backend"` only when `import.meta.env.DEV` is true, and throwing at build/startup if unset in production.
  2. Replace both `appSlice.ts` `baseUrl` and `constants.ts` `proxyAddress` with this helper; document `VITE_API_BASE_URL` in `apps/coupe-frontend/.env.example`.
  3. Align mismatched RTK Query routes/methods with the backend controllers and remove/guard dead `/pictures` endpoints.
- **How to Verify:**
  - Run `npm run build --workspace=coupe-frontend` with `VITE_API_BASE_URL` set to a staging/prod URL and grep `dist/` for `localhost:3000` (must have zero matches).

---

### ITEM 7 (MEDIUM): Rate Limiting for Campus Shared-IP Environments

- **Files:**
  - `apps/coupe-backend/src/app.module.ts`
  - `apps/coupe-backend/src/main.ts`
  - `apps/coupe-backend/src/modules/users/users.controller.ts`
- **Issue:**
  - Global `ThrottlerGuard` allows 100 requests/60s across all endpoints without `trust proxy` or auth-specific limits.
  - Because many students may share a single campus NAT IP, a tight per-IP limit on auth routes would cause false lockouts across the campus.
- **Fix:**
  1. Add `app.set('trust proxy', 1)` in `main.ts` (for single reverse proxy deployments like Render).
  2. Implement a custom `ThrottlerGuard` (or route-level key generator) for auth routes (`login`, `register`, `login-with-google`, `request-password`, `change-password`) that limits by **normalized `email` + `ip`** (e.g., 5–10 attempts per 15 min per `(email, ip)`), paired with a **looser per-IP cap** (e.g., 60–100 requests per min per IP) so campus NAT users aren't blocked by one student's typos.
- **How to Verify:**
  - Test >5 failed login/reset attempts for the same `(email, ip)` -> returns `429 Too Many Requests`; test a different email from the same IP -> still allowed up to the looser per-IP cap.

---

### ITEM 8 (MEDIUM): Secrets, Environment Validation & XSS/Token Storage

- **Files:**
  - `apps/coupe-backend/src/main.ts`, `apps/coupe-backend/src/app.module.ts`
  - `apps/coupe-backend/src/middleware/authorization/google.strategy.ts` (hardcoded `onrender.com` callback URL)
  - `apps/coupe-frontend/src/store/slices/userSlice.ts` (`localStorage` token)
  - `apps/coupe-frontend/src/pages/Media/PostPage.tsx` (`dangerouslySetInnerHTML`)
- **Findings:**
  - `.env` files are properly gitignored (`git check-ignore` confirmed) and no live API keys, DB URIs, or JWT secrets were found in tracked files (other than `'GeneralPassword123'` in `users.service.ts`).
  - However, the backend does not validate required env vars (`DB_URI`, `JWT_SECRET`, `JWT_TIME`, `CLIENT_URL`, `SERVER_URL`) at startup, `google.strategy.ts` hardcodes the Render callback URL, and `PostPage.tsx` renders `postData.content` via `dangerouslySetInnerHTML` without sanitization while the JWT is stored in `localStorage`.
- **Fix:**
  1. Validate required backend env vars on startup (fail fast if `JWT_SECRET` or `DB_URI` is missing).
  2. Derive `GoogleStrategy` `callbackURL` from `SERVER_URL` (or remove the dormant strategy if unused).
  3. Sanitize `postData.content` with `DOMPurify` before `dangerouslySetInnerHTML` in `PostPage.tsx` (long-term: migrate auth tokens to `HttpOnly; Secure; SameSite=Lax` cookies).
  4. Add secret scanning (e.g., `gitleaks`) to CI and verify git history has no leaked `.env` commits.
- **How to Verify:**
  - Unset `JWT_SECRET` and confirm backend refuses to boot; test `PostPage` with `<script>`/`onerror=` payload in post content and confirm it is stripped.

---

### ITEM 9 (MEDIUM): Tests & CI Hardening

- **Files:**
  - `.github/workflows/ci.yml`
  - `apps/coupe-backend/test/app.e2e-spec.ts`
  - `apps/coupe-backend/src/middleware/authorization/guards/authorization.guards.spec.ts`
- **Issue:**
  - `ci.yml` runs `lint`, `build`, and `test:ci`, but does **not** run `test:e2e`, `npm audit`, or secret scanning.
  - `app.e2e-spec.ts` only tests `GET /` with mocked `AppController` and does not exercise `ValidationPipe`, `RolesGuard`, `VerifyLogin`, `ThrottlerGuard`, or any auth/write routes.
  - Frontend has only 1 test file (`constants.test.ts`, 3 tests).
- **Fix:**
  1. Add `test:e2e` to `.github/workflows/ci.yml` covering auth, `PUT /user` mass assignment rejection, `isBanned` rejection, password reset token expiry, and admin-only write endpoints.
  2. Add `npm audit --audit-level=high` and `gitleaks` to CI.
  3. Add frontend tests for `getApiBaseUrl()` and auth forms (`Login`, `ResetPassword`, `RecoverPassword`).
- **How to Verify:**
  - Push a branch/PR and confirm the updated CI workflow runs lint, build, unit tests, e2e security tests, and secret/dependency checks cleanly.
