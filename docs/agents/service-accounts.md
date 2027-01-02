# Service accounts

A token acts as the person who made it. For a bot that runs without you, make a service account. It has its own name, its own memberships and its own tokens.

![The list of service accounts of an organization](../images/app/service-accounts-dark.png)

Axiom doesn't start the bot. You run it yourself, for example from a cron job or a CI schedule.

## Make one

1. Open the organization's settings and choose **Service accounts**. You need to be an owner or admin there.
2. Give the bot a username and a description, and pick its owners.
3. Add it to the teams and wiki spaces it works in.
4. Create a token and give it to the bot. Axiom shows it once.

## Owners

Every bot has at least one person as owner. Owners decide on the bot's [approval requests](approvals.md), manage its tokens and can stop it. A bot can only be in places that one of its owners can open too.

A bot without any owner left is suspended until someone gives it a new one.

## Tokens

A token works for 1 to 365 days, 90 by default. The owners get a notification two weeks before it ends.

**Rotate** makes a new token with the same scopes. The old one keeps working for at most seven days, so you have time to switch.

## Stop a bot

Choose **Suspend**. Its tokens stop working at once and its open requests are cancelled. **Resume** starts it again.

## Limits

A bot is a member at most and never an admin. It can't be assigned to an issue, mentioned or notified. Its requests wait seven days by default. The [MCP server page](../axiom-mcp-server.md#service-accounts) lists every rule.
