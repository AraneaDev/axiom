# Approvals

Some calls from an agent wait for you. Axiom keeps the request, the agent gets a link to it, and nothing runs until you decide.

![A request from an agent to delete an issue, with buttons to approve and reject it](../images/app/approval-dark.png)

## What waits

These wait unless an organization relaxes the rule:

- Deleting and removing things
- Changing more than ten items in one call
- Moving an issue to another project, or a page to another wiki space

These always wait, and no setting changes that:

- Changing who can see or edit something
- Everything that needs the `admin` scope, such as members, teams and tokens
- Merging or closing a pull request and deleting a branch

Your own clicks in the web app never wait.

## Decide

Open **Agent approvals**. A request shows what will happen, who asked and the exact input. Approve it and the action runs with the rights you have at that moment. Reject it and the agent hears that it was refused.

A request expires after an hour. An agent can wait for the answer or continue with other work and check later.

Approving works only in the web app. An agent can't approve its own request.

## Change the rules

An organization owner can switch the rules for deleting and moving, set another limit for bulk changes and name actions that always or never wait. You can make the rules stricter for your own tokens, but not looser.

The [MCP server page](../axiom-mcp-server.md#approvals) has all details, including the error codes.
