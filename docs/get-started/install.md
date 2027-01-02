# Install Axiom

Axiom runs in Docker: the app, a worker, PostgreSQL and Redis. You need Git, Docker with Docker Compose, and about 2 GB of free memory to build it.

## 1. Get the code

```bash
git clone https://github.com/AraneaDev/axiom.git
cd axiom
```

## 2. Write the settings

This makes an `.env` file with new secrets. Replace the address if you already have a domain:

```bash
cat > .env <<EOF
FRONTEND_URL=http://localhost:7000
CORS_ORIGIN=http://localhost:7000
POSTGRES_PASSWORD=$(openssl rand -hex 32)
REDIS_PASSWORD=$(openssl rand -hex 32)
JWT_SECRET=$(openssl rand -hex 32)
JWT_REFRESH_SECRET=$(openssl rand -hex 32)
AXIOM_ENCRYPTION_KEY=$(openssl rand -base64 32)
EOF
```

Save `AXIOM_ENCRYPTION_KEY` in your password manager now. [Backups and secrets](../run/backups-and-secrets.md) explains why.

## 3. Start it

```bash
docker compose up -d --build
```

The first build takes a few minutes. Check that Axiom is up:

```bash
curl http://localhost:7000/api/health
```

The answer starts with `"status":"healthy"`.

## 4. Make your account

Open `http://localhost:7000/register` and register. **The first account becomes platform admin**, so do this before others can reach the server. After that, people need an invitation.

Axiom then offers to set up two-factor sign-in. Choose **Set up later** to skip it. You find it again under **Settings**, **Security**. There you can also turn it off with a code from your app, for example to move to another phone.

## Before others use it

Axiom listens only on the machine itself. Put a reverse proxy with HTTPS in front of it, as [Deployment](../deployment.md) describes, and set `FRONTEND_URL` and `CORS_ORIGIN` to the public address.

To let Axiom send email, such as links to reset a password, add the `SMTP_` settings from `.env.staging.example`.

## Next

[Set up your first project](first-project.md).
