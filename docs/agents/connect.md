# Connect an agent

An agent works in Axiom with a token of your account. It can do what you can do, limited to the scopes you give the token.

## Make the connection

1. Open **Settings** and choose **Connect an agent**.
2. Pick Claude Code, Codex or another client.
3. Check the name, the number of days and the scopes, then create the token.
4. Copy the command or the settings block. Axiom shows the token once.

![The page that connects an agent, with a switch for each scope](../images/app/connect-agent-dark.png)

For Claude Code you get one command to run:

```bash
claude mcp add --transport http axiom https://axiom.example.com/api/mcp \
  --header "Authorization: Token tk_..."
```

For Codex you get a block for `~/.codex/config.toml`. Any other MCP client needs the address and the header, which the page shows too.

The token lasts 90 days unless you change that. It gets no `admin` scope, so the agent can't ask to change members or permissions.

## Try it

Ask the agent to find your open issues. It has five tools:

| Tool | Does |
|---|---|
| `search` | Finds issues and pages |
| `read` | Opens one or more of them, with the details it asks for |
| `describe` | Shows which actions exist and what they take |
| `act` | Runs an action, or several in a row |
| `upload` | Adds a file |

The [MCP server page](../axiom-mcp-server.md) describes each tool with examples.

## See what it did

Every change through a token carries the token's name in the history. Name the token after the agent, and you can tell its work from yours.

## Stop it

Revoke the token under **Settings**, **API Tokens**. The next call with it is refused.

An agent that runs without you, on a schedule for example, is better off with a [service account](service-accounts.md).
