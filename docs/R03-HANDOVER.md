# R03 Data Protection Handover

## Scope and structure

- The broken `smart-fit` gitlink is staged for replacement by ordinary tracked frontend source from the shared project.
- The restored frontend includes its manifest, lockfile, source, public assets, and a placeholder-only `smart-fit/.env.example`.
- `.gitignore` excludes environment files, dependencies, and generated frontend output.
- No commit or push has been made.

## R03 controls

- `backend/security/profileData.js` defines safe ordinary/admin response representations and a strict profile-update allowlist.
- `backend/controllers/userController.js` updates and reads only the trusted authenticated account ID; missing accounts are not created through profile updates.
- Ordinary responses exclude passwords, password hashes, roles, phone numbers, timestamps, and unrelated account data.
- `backend/controllers/recommendationController.js` and `backend/controllers/clothesController.js` treat a client `userId` only as a requested resource identifier.
- Stored-profile recommendation and try-on requests require trusted identity, ownership equality, and an existing stored profile.
- Guest recommendation and try-on requests require explicitly supplied inline profile data and never retrieve a private stored profile.
- Frontend profile payloads no longer use email as account-selection authority. UI-only fields remain local where needed.

## Authentication integration points

The authentication owner must provide the existing injected interface `{ userId, role }` through `getAuthenticatedUser(req)` for these factories:

- `createSaveProfileHandler` and `createGetProfileHandler` in `backend/controllers/userController.js`.
- `createGetRecommendationsHandler` in `backend/controllers/recommendationController.js`.
- `createTryOnGarmentHandler` in `backend/controllers/clothesController.js`.
- `listAllUsers` additionally requires the trusted role `admin`.

The currently exported route handlers use fail-closed defaults. Do not replace this interface with `req.user`, `req.auth`, headers, query parameters, or body identity without coordination.

## Separate R05 stock work

- `backend/services/stockService.js` validates positive whole-number quantities before order creation/payment-session creation.
- Omitted quantity retains the existing default of `1`.
- Explicit zero, negative, fractional, nonnumeric, unsafe, and over-limit quantities are rejected.
- The proposed maximum is `100` units per line item. This is pending agreement from the R05 owner.
- Color/size stock calculation and payment-time reduction remain separate from R03 profile protection.

## Validation results

- Backend `npm ci`: passed using the existing lockfile; npm reported 6 audit vulnerabilities. No audit fix was run.
- Frontend `npm ci`: passed using the existing lockfile; npm reported 72 audit vulnerabilities and deprecation warnings. No audit fix was run.
- Frontend production build: passed with existing ESLint warnings.
- Frontend non-watch tests: 1 suite passed; 2 suites failed. The failures are an existing rule-engine expectation mismatch and Jest failing to resolve `react-router-dom` under the installed React Router 7 package.
- Isolated backend security/stock tests: 18 passed, 0 failed.

## Remaining limitations and runtime setup

- Backend startup calls `mongoose.connect(process.env.MONGO_URI)` immediately. Runtime testing needs a disposable test MongoDB database and a non-production test environment.
- Payment runtime testing needs Stripe test configuration and a controlled webhook/session setup; payment endpoints were not invoked here.
- Required environment-variable names are `MONGO_URI`, `PORT`, `CLIENT_URL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `REACT_APP_API_BASE_URL`. Values are intentionally not recorded here.
- Real authentication must be integrated before end-to-end anonymous, A-to-A, and A-to-B authorization tests can be completed.
- `backend/node_modules` is tracked by the repository. `npm ci` rewrote 2,298 tracked dependency files; this installation side effect is left for group review rather than silently restored.

## Review cleanup and remaining frontend failures

- `backend/node_modules` has now been removed from the Git index with `git rm --cached -r`; the installed directory remains on disk. This intentionally stages dependency-file deletions and is separate from frontend restoration, R03 source changes, and R05 stock changes.
- The root `.gitignore` now contains `**/node_modules/` in addition to the existing explicit backend/frontend rules.
- No intentional application edits were found under `backend/node_modules`; all inspected changes were generated dependency contents or package metadata from `npm ci`.
- `ruleEngine.test.js` expects the breakdown total to equal `68`, but the implementation has two separate formulas. `getRecommendationBreakdown` scores Medium/Medium/Black as size `60` + body shape `15` + fair/black tone `30` = `105`, clamped to `95`. `getRecommendationPercentage` uses the older weighted formula: fair/black color `85 * 0.5` + medium body `75 * 0.3` + contrast `15 * 0.2` = `68`. The test exposes an implementation-contract mismatch; its expected value was not changed.
- `App.test.js` imports `App`, which imports `react-router-dom`. The lockfile installs `react-router-dom@7.12.0`; its package declares `main: ./dist/main.js`, but that file is absent while `dist/index.js` and `dist/index.mjs` exist. CRA 5/Jest resolution follows the broken `main` path and reports the module as unresolved. The production build succeeds because its bundler uses the package's module/exports path. No package was downgraded or replaced.

## npm audit review (read-only)

Reports were generated with `npm audit --json` on 2026-12-25 and preserved unchanged under `docs/evidence/npm-audit/`. Temporary copies were used for analysis. `npm audit fix` was not run. This is dependency vulnerability reporting, not the required SonarQube SAST analysis.

- Backend: 6 advisories — 3 critical, 2 high, 1 moderate, 0 low. The critical exposure includes direct `mongoose` and transitive `mongodb` and `proxy-addr`; high findings include transitive `body-parser` and `path-to-regexp`; `qs` is moderate. The backend manifest places runtime dependencies in `dependencies`, so these are production-relevant until dependency-owner review determines affected code paths and compatible upgrades.
- Frontend: 72 advisories — 4 critical, 40 high, 18 moderate, 10 low. Direct findings include `react-router-dom` (high via `react-router`) and `react-scripts` (high via build tooling). Critical/high transitive findings include `cross-spawn`, `shell-quote`, `websocket-driver`, `proxy-addr`, `lodash`, `postcss`, `ws`, and related webpack/SVGO tooling. The manifest currently places even build/test tooling in `dependencies`, so npm labels all findings non-development; operationally, much of this set is build/test-only, while `react-router-dom` is runtime-relevant. Review and remediation should be coordinated with the dependency owner without changing this branch's lockfiles.
- SonarQube SAST remains a separate required analysis and has not been substituted by `npm audit`.
