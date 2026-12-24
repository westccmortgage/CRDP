# CRDP Jobs — isolated MVP, 2026-12-24

**Not launched.** This is a source-code and local-preview deliverable, not a public jobs URL. No real workers, job offers, contact records, SMS messages, email, accounts, payment or DB migration have been created. The existing CRDP portfolio must remain unchanged. The pilot will start on the owner's approved actual site, after scope and employment arrangements are confirmed privately.

## Quick local preview (Node 24; no external provider needed)

    npm test
    export CRDP_JOBS_MODE=local-preview
    export CRDP_JOBS_APP_ORIGIN=http://127.0.0.1:8791
    export CRDP_JOBS_DATA_KEY="$(openssl rand -hex 32)"
    export CRDP_JOBS_SQLITE_PATH="$PWD/preview.sqlite"
    npm start

Keep the same generated key securely for the same local DB; if starting fresh, delete **only this synthetic preview DB**. Navigate to http://127.0.0.1:8791. Only fictional US 202-555-01xx numbers are accepted, code 123456. For synthetic email use name@example.invalid, verification code 654321; no provider is called. Do not use real worker data. Browser preview is localhost only; hosted Netlify explicitly rejects preview mode. The production configuration is disabled by default.

Test with two isolated browser profiles. Worker +1 202 555 0101, employer +1 202 555 0102; choose CA/Los Angeles County and fictional project label, select the same skills (cabinet installation and door repair), worker availability before job start, pay range and dates. Submit the synthetic job, then worker expresses interest and employer confirms; only then do both see each other's fictional contact. Both confirm start/completion, review independently; review releases after both respond or 7 days. Employee and business-contractor pathways separate; licensed-business worker requires human license confirmation. No placement guarantee, no payroll, no payment handling.

## Implemented and verified in local integration suites
- EN/ES mobile-oriented web interface; two entry paths, phone verification, minimal profile, 14 groups / 104 practical task IDs + bilingual aliases; optional moderated custom tag. Search, group drill-down, selection up to 12. BLS occupational families are references, not legal/license classifications.
- Conversational text-to-draft based on explicit task aliases. Suggestions are NOT auto selected; user selects. Pay, dates, arrangement, license and location are never inferred. Voice/photo integration is not implemented.
- SQLite persisted locally; pg adapter and portable private-schema SQL for dedicated PostgreSQL, no production schema changes. Express interest, mutual accept (one position atomically), start and completion confirmed by both, cancellation before start, close jobs, review without sentiment incentives or withholding wages, report/block. Stale availability not suggested after 7 days. State schema US-ready, policy validation currently CA/LA only; no ranking on names, language, ZIP, age, or other protected traits/proxies.
- HttpOnly SameSite session token, keyed hash, encrypted phone/email, OTP throttling, anti-bot provider adapter, same-origin JSON mutation enforcement, participant-scoped access, bound parameters, no public full addresses/contacts. Production gates are additional to (not a replacement for) human/legal/security review.
- Independent Twilio Verify and Turnstile adapters; alert outbox honors preference, email verification flow, no real delivery in preview. A guarded external queue-drain module with quiet hours, daily digest and no automatic retry after ambiguous provider outcome exists. No schedule or live delivery installed. Twilio STOP/onboarding/A2P lifecycle and email unsubscribe link/workflows must be wired/tested before alerts. In-app notifications work now.
- Dormant supplier catalogue and project stage/task/evidence reference/owner decision tables only. No ads, no Stripe or billing. Worker always free; employer pilot free; pricing not installed.

## Hosted architecture — separate site, separate DB
App path is independent from the portfolio. Create a dedicated Jobs Netlify project for this app directory (never point the existing californiardp.com site build here). Keep noindex and restricted deploy access through staging. Link to Git branch/path only after staging project confirmed. Run on Node 24; install pinned dependencies with npm ci. Netlify functions rewrite /api/* to jobs.mjs. A production app never bootstraps a DB or turns on a demo code. PostgreSQL credentials must be for a least-privilege dedicated Jobs database and schema crdp_jobs, not any existing StateCourse, Pegasus, mortgage or Admin DB. See DEPLOYMENT.md.

## Important limits
No actual provider or Postgres production integration tested; no live employment, identity, classification, license, legal review or wage attestations yet. Phone number verifies possession, not identity. User-submitted custom skills never auto-match before review; skill labels are practical tasks, not permission to perform regulated work. Existing local browser QA status is in QA.md. This code is a preview foundation, not a finished production approval.

## Source references
- Occupational catalogue basis: https://www.bls.gov/ooh/construction-and-extraction/
- Carpenter description: https://www.bls.gov/ooh/construction-and-extraction/carpenters.htm
- California classification: https://www.dir.ca.gov/dlse/faq_independentcontractor.htm
- CSLB licensing: https://www.cslb.ca.gov/contractors/applicants/contractors_license/exam_application/before_applying_for_license.aspx
- Twilio Verify: https://www.twilio.com/docs/verify/api
- Turnstile server validation: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
