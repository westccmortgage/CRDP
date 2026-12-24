-- Prototype migration; run only in a new dedicated database, never the CRDP portfolio or another company's DB.
CREATE TABLE IF NOT EXISTS accounts (
 id TEXT PRIMARY KEY, phone_key TEXT NOT NULL UNIQUE, phone_cipher TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
 token_hash TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id), expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS auth_challenges (
 id TEXT PRIMARY KEY, phone_key TEXT NOT NULL, phone_cipher TEXT NOT NULL, expires_at TEXT NOT NULL,
 attempts INTEGER NOT NULL DEFAULT 0, consumed INTEGER NOT NULL DEFAULT 0 CHECK(consumed IN (0,1))
);
CREATE TABLE IF NOT EXISTS throttles (
 bucket TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0, expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS profiles (
 account_id TEXT PRIMARY KEY REFERENCES accounts(id), role TEXT NOT NULL CHECK(role IN ('worker','employer')),
 display_name TEXT NOT NULL, language TEXT NOT NULL CHECK(language IN ('en','es')),
 state TEXT NOT NULL, region TEXT NOT NULL, postal TEXT NOT NULL, availability TEXT,
 skills_json TEXT NOT NULL DEFAULT '[]', custom_skill TEXT, classification TEXT CHECK(classification IN ('employee','licensed_subcontractor')),
 minimum_cents INTEGER, license_number TEXT, license_status TEXT NOT NULL DEFAULT 'unverified',
 preference_sms INTEGER NOT NULL DEFAULT 0 CHECK(preference_sms IN (0,1)),
 preference_email INTEGER NOT NULL DEFAULT 0 CHECK(preference_email IN (0,1)),
 email_cipher TEXT, email_verified INTEGER NOT NULL DEFAULT 0 CHECK(email_verified IN (0,1)),
 consent_at TEXT, consent_version TEXT, digest TEXT NOT NULL DEFAULT 'immediate' CHECK(digest IN ('immediate','daily')),
 enabled INTEGER NOT NULL DEFAULT 1 CHECK(enabled IN (0,1)), updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS consent_events (
 id TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id),
 channel TEXT NOT NULL, choice INTEGER NOT NULL CHECK(choice IN (0,1)),
 version TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS projects (
 id TEXT PRIMARY KEY, employer_id TEXT NOT NULL REFERENCES accounts(id), private_label TEXT NOT NULL,
 state TEXT NOT NULL, region TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS jobs (
 id TEXT PRIMARY KEY, employer_id TEXT NOT NULL REFERENCES accounts(id), project_id TEXT NOT NULL REFERENCES projects(id),
 title TEXT NOT NULL, description TEXT NOT NULL, state TEXT NOT NULL, region TEXT NOT NULL,
 postal TEXT NOT NULL, skills_json TEXT NOT NULL, custom_skill TEXT, route TEXT NOT NULL CHECK(route IN ('employee','licensed_subcontractor')),
 start_on TEXT NOT NULL, end_on TEXT NOT NULL, pay_min INTEGER NOT NULL CHECK(pay_min>0),
 pay_max INTEGER NOT NULL CHECK(pay_max>=pay_min), pay_unit TEXT NOT NULL CHECK(pay_unit IN ('hour','project')),
 license_required INTEGER NOT NULL CHECK(license_required IN (0,1)), responsibility TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('draft','pending_review','open','filled','closed','rejected')),
 created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS matches (
 id TEXT PRIMARY KEY, job_id TEXT NOT NULL REFERENCES jobs(id), worker_id TEXT NOT NULL REFERENCES accounts(id),
 employer_id TEXT NOT NULL REFERENCES accounts(id), status TEXT NOT NULL CHECK(status IN ('suggested','interested','accepted','started','completed','declined','cancelled')),
 worker_share INTEGER NOT NULL DEFAULT 0 CHECK(worker_share IN (0,1)), employer_share INTEGER NOT NULL DEFAULT 0 CHECK(employer_share IN (0,1)),
 worker_started INTEGER NOT NULL DEFAULT 0 CHECK(worker_started IN (0,1)), employer_started INTEGER NOT NULL DEFAULT 0 CHECK(employer_started IN (0,1)),
 worker_done INTEGER NOT NULL DEFAULT 0 CHECK(worker_done IN (0,1)), employer_done INTEGER NOT NULL DEFAULT 0 CHECK(employer_done IN (0,1)),
 created_at TEXT NOT NULL, updated_at TEXT NOT NULL, completed_at TEXT,
 UNIQUE(job_id,worker_id)
);
CREATE TABLE IF NOT EXISTS reviews (
 id TEXT PRIMARY KEY, match_id TEXT NOT NULL REFERENCES matches(id), author_id TEXT NOT NULL REFERENCES accounts(id),
 subject_id TEXT NOT NULL REFERENCES accounts(id), rating INTEGER CHECK(rating BETWEEN 1 AND 5), feedback TEXT,
 skipped INTEGER NOT NULL CHECK(skipped IN (0,1)), created_at TEXT NOT NULL, UNIQUE(match_id,author_id)
);
CREATE TABLE IF NOT EXISTS reports (
 id TEXT PRIMARY KEY, reporter_id TEXT NOT NULL REFERENCES accounts(id), match_id TEXT REFERENCES matches(id), reason TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS blocks (
 blocker_id TEXT NOT NULL REFERENCES accounts(id), blocked_id TEXT NOT NULL REFERENCES accounts(id),
 created_at TEXT NOT NULL, PRIMARY KEY(blocker_id,blocked_id)
);
CREATE TABLE IF NOT EXISTS notifications (
 id TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id), event_type TEXT NOT NULL, subject_id TEXT NOT NULL,
 channel TEXT NOT NULL CHECK(channel IN ('in_app','sms','email')),
 status TEXT NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','suppressed','preview','sending','sent','failed')),
 created_at TEXT NOT NULL, delivery_ref TEXT, attempted_at TEXT, UNIQUE(account_id,event_type,subject_id,channel)
);
-- Dormant extension point. No supplier onboarding, ads or payments in MVP.
CREATE TABLE IF NOT EXISTS supplier_catalog_extension (
 id TEXT PRIMARY KEY, state TEXT NOT NULL, region TEXT NOT NULL, category_id TEXT NOT NULL,
 visibility TEXT NOT NULL DEFAULT 'inactive' CHECK(visibility='inactive')
);
CREATE INDEX IF NOT EXISTS idx_job_lookup ON jobs(state,region,status,start_on);
CREATE INDEX IF NOT EXISTS idx_worker_lookup ON profiles(role,state,region,enabled);
CREATE INDEX IF NOT EXISTS idx_matches_worker ON matches(worker_id,status);
CREATE INDEX IF NOT EXISTS idx_matches_employer ON matches(employer_id,status);
CREATE INDEX IF NOT EXISTS idx_outbox ON notifications(status,channel,created_at);
-- Isolated collaboration metadata, reserved for future project manager flow.
-- No MDAI service, images, inspection or approval automation implemented.
CREATE TABLE IF NOT EXISTS project_stages (
 id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id), stage_label TEXT NOT NULL,
 owner_account_id TEXT NOT NULL REFERENCES accounts(id), created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS project_tasks (
 id TEXT PRIMARY KEY, stage_id TEXT NOT NULL REFERENCES project_stages(id), task_label TEXT NOT NULL,
 assigned_responsible_id TEXT REFERENCES accounts(id), status TEXT NOT NULL DEFAULT 'draft', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS task_evidence_refs (
 id TEXT PRIMARY KEY, task_id TEXT NOT NULL REFERENCES project_tasks(id), opaque_ref TEXT NOT NULL,
 media_kind TEXT NOT NULL, captured_at TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS task_owner_decisions (
 id TEXT PRIMARY KEY, task_id TEXT NOT NULL REFERENCES project_tasks(id), owner_account_id TEXT NOT NULL REFERENCES accounts(id),
 decision TEXT NOT NULL CHECK(decision IN ('pending','accepted','changes_required')), decided_at TEXT
);

CREATE TABLE IF NOT EXISTS email_challenges (
 id TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id), email_key TEXT NOT NULL,
 code_hash TEXT NOT NULL, expires_at TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0,
 consumed INTEGER NOT NULL DEFAULT 0 CHECK(consumed IN (0,1))
);
CREATE TABLE IF NOT EXISTS delivery_batches (
 id TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id),
 channel TEXT NOT NULL, batch_day TEXT NOT NULL, state TEXT NOT NULL,
 created_at TEXT NOT NULL, UNIQUE(account_id,channel,batch_day)
);
