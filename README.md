<!-- aranea-top:start -->
<div align="center">

<h1><picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/images/banner-light.svg">
  <img src="docs/images/banner.svg" alt="Axiom: Issues, sprints and a wiki that your agents can work in too." width="100%">
</picture></h1>

[Install](#install) · [Documentation](https://axiom.aranea.dev) · [All tools](https://aranea.dev/tools)

[![Release](https://img.shields.io/github/v/release/AraneaDev/axiom?label=release&labelColor=191d26&color=00744a)](https://github.com/AraneaDev/axiom/releases)
[![CI](https://img.shields.io/github/actions/workflow/status/AraneaDev/axiom/ci.yml?branch=master&label=CI&labelColor=191d26)](https://github.com/AraneaDev/axiom/actions/workflows/ci.yml)
[![License](https://img.shields.io/github/license/AraneaDev/axiom?label=license&labelColor=191d26&color=5b3fe0)](LICENSE)

</div>
<!-- aranea-top:end -->

Axiom is a place to plan work and write it down, on your own server. It has issues, boards, sprints and a wiki, and replaces Jira and Confluence. Coding agents work in it too, with their own tokens and a history of what they changed.

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/images/app/board-light.png">
  <img src="docs/images/app/board-dark.png" alt="A project board in Axiom with issues in columns, coloured by priority">
</picture>

## Install

You need Git and [Docker](https://docs.docker.com/engine/install/) with Docker Compose. This gets the code, makes the secrets and starts Axiom:

```bash
git clone https://github.com/AraneaDev/axiom.git
cd axiom
cat > .env <<EOF
FRONTEND_URL=http://localhost:7000
CORS_ORIGIN=http://localhost:7000
POSTGRES_PASSWORD=$(openssl rand -hex 32)
REDIS_PASSWORD=$(openssl rand -hex 32)
JWT_SECRET=$(openssl rand -hex 32)
JWT_REFRESH_SECRET=$(openssl rand -hex 32)
AXIOM_ENCRYPTION_KEY=$(openssl rand -base64 32)
EOF
docker compose up -d --build
```

Open `http://localhost:7000/register` and make your account. The first one becomes the admin. Keep a copy of `AXIOM_ENCRYPTION_KEY`, because a backup is incomplete without it. [Install Axiom](docs/get-started/install.md) explains each step and what to do before others use it.

## Connect an agent

Open **Settings**, **Connect an agent**. Axiom makes a token and shows the command for Claude Code or the settings for Codex:

```bash
claude mcp add --transport http axiom https://axiom.example.com/api/mcp \
  --header "Authorization: Token tk_..."
```

The agent can then search, read and change issues and pages, within the scopes you chose. Some calls wait until you approve them in the web app, such as deleting an issue or merging a pull request.

## What you get

- **Issues and boards**: your own columns, limits, custom fields, sub-issues and links
- **Sprints and roadmap**: a backlog, sprint reports, a timeline and milestones
- **Wiki**: Markdown pages that several people edit at once, with live query results in them
- **Queries**: a query language for search, dashboards and automation
- **GitHub**: branches, pull requests and checks on the issue, import of GitHub Issues and release notes
- **Agents**: an MCP server, approvals, and service accounts for bots that run without you

Axiom hosts no code and runs no agents itself.

[First project](docs/get-started/first-project.md) · [Queries](docs/use/search-and-queries.md) · [Approvals](docs/agents/approvals.md) · [Set up GitHub](docs/github/set-up.md) · [Deployment](docs/deployment.md) · [All pages](docs/README.md)

<!-- aranea-end:start -->

---

[Documentation](https://axiom.aranea.dev) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [License](LICENSE)

See the other [Aranea tools](https://aranea.dev/tools).

<!-- aranea-end:end -->
