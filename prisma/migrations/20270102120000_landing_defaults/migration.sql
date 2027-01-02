-- Axiom hosts no git, so the landing page no longer says so. Text an admin wrote stays.
ALTER TABLE "site_settings" ALTER COLUMN "heroTitle" SET DEFAULT 'Plan. Track. Document.';
ALTER TABLE "site_settings" ALTER COLUMN "heroSubtitle" SET DEFAULT 'Issues, sprints and a wiki on your own server, for you and your agents.';

UPDATE "site_settings" SET "heroTitle" = 'Plan. Track. Document.' WHERE "heroTitle" = 'Code. Track. Document.';
UPDATE "site_settings" SET "heroSubtitle" = 'Issues, sprints and a wiki on your own server, for you and your agents.' WHERE "heroSubtitle" = 'Git hosting, issue tracking, and documentation — unified with built-in AI integration.';
