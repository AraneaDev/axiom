# Automation

A rule does something for you when an issue changes. You find the rules in a project's settings, under **Automations**.

![A project's automation rules](../images/app/automation-dark.png)

## The parts of a rule

1. **Trigger.** What starts the rule: an issue is created, gets a new status, is assigned or gets a label. Eight more triggers come from GitHub, such as a merged pull request or a failed check.
2. **Condition.** A [query](search-and-queries.md) the issue has to match, such as `type = Bug AND priority = Critical`. Leave it empty to run the rule every time.
3. **Actions.** What happens: set the status, assignee or another field, add a label or comment, create an issue, send an email or call a webhook.

## Use values from the issue

Put a variable between double braces in the text of an action:

<div v-pre>

```text
{{issue.title}} is now assigned to {{issue.assignee.displayName}}.
```

</div>

GitHub triggers add `github.` variables, such as `github.pr.url` and `github.checks.failedNames`. The [MCP page](../axiom-mcp-server.md#github-automation) lists them all.

## Rules you get with GitHub

Linking a repository adds up to four rules: move an issue when its pull request opens or merges, and comment when a pull request merges or a check fails. Change or delete them as you like.

A GitHub trigger needs the issue key in the branch name or the title of the pull request.
