# Security

Please do not open a public issue for a security problem. Use **Report a vulnerability** on the [Security tab](https://github.com/AraneaDev/axiom/security) of the repository, and include the version or commit and the steps to reproduce it.

Only the latest version gets fixes.

## Before you go live

- Use HTTPS, and let a reverse proxy be the only way in. The production setup listens on `127.0.0.1` for that reason.
- Give every secret in `.env` its own random value.
- Keep a copy of `AXIOM_ENCRYPTION_KEY` somewhere safe. It seals two-factor secrets and GitHub credentials, and without it they are lost.
- Do not load the demo data in production: its accounts have a public password.
- Store backups on another machine.
