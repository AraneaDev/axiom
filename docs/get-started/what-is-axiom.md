# What is Axiom?

Axiom is a place to plan work and write it down: issues on a board, sprints, a roadmap and a wiki, on your own server. I built it to replace Jira and Confluence in work where a coding agent does part of the job.

![A project board in Axiom with issues in four columns](../images/app/board-dark.png)

## What you get

- **Issues** with types, priorities, labels, custom fields, sub-issues and links between them
- **Boards** with your own columns, limits per column and rules for which move is allowed
- **Sprints** with a backlog, a goal and a report at the end
- **A wiki** in Markdown that several people can edit at the same time
- **Search** with a query language, and dashboards built from those queries
- **Automation** that reacts to issues and to GitHub

## How agents fit in

An agent connects through the built-in [MCP server](../axiom-mcp-server.md) and uses the same actions as the web app. It gets a token with the scopes you pick, and the history shows which changes came through that token.

Some calls wait for you. Deleting an issue, for example, runs only after you approve it in the web app. [Approvals](../agents/approvals.md) explains which calls wait.

## What Axiom leaves to others

Axiom hosts no code. It links each project to one GitHub repository and shows branches, pull requests and checks on the issue they belong to. It also runs no agents: you start those yourself, and Axiom gives them a name, rights and a history.

## Next

[Install Axiom](install.md), then [set up your first project](first-project.md).
