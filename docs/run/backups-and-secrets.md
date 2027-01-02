# Backups and secrets

A complete backup has three parts: the database, the uploaded files and the encryption key.

## Back up

Run these in the folder with `docker-compose.yml`:

```bash
docker compose exec -T db pg_dump -U axiom axiom > axiom-$(date +%F).sql
docker compose exec -T api tar -cz -C /data/uploads . > uploads-$(date +%F).tar.gz
```

Copy both files to another machine. Keep `AXIOM_ENCRYPTION_KEY` somewhere else, such as a password manager, so that one stolen backup doesn't hold both.

## The encryption key

Axiom encrypts two-factor secrets and GitHub credentials with `AXIOM_ENCRYPTION_KEY`. The key is only in your `.env`.

Without the key those values can't be read again. Issues and pages are still there, but everyone has to set up two-factor again, and you create the GitHub App again.

## Restore

Restore into an empty database, with the key that belongs to the backup in `.env`:

```bash
docker compose up -d db
docker compose exec -T db psql -U axiom axiom < axiom-2027-01-31.sql
docker compose up -d
docker compose exec -T api tar -xz -C /data/uploads < uploads-2027-01-31.tar.gz
```

Try this once on another machine before you need it.

## Change the key

[Deployment](../deployment.md#encryption-key-backup-and-rotation) lists the steps to replace the key without losing anything.

## Update

Make a backup, then:

```bash
git pull
docker compose up -d --build
```

Changes to the database run before the new version starts.
