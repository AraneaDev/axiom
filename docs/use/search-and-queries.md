# Search and queries

The search bar finds issues and wiki pages by their text. For anything more exact, write a query.

## Short form

Put a field, a colon and a value together. Every part has to match:

```text
type:bug priority:high assignee:@me
```

Quote a value that contains a space: `status:"In Progress"`.

## Full form

Use `AND`, `OR`, `NOT` and parentheses when you need more:

```text
type = Bug AND (priority IN (High, Critical) OR storyPoints > 5)
```

These cover common questions:

| Question | Query |
|---|---|
| What is open and assigned to me? | `assignee = currentUser() AND done = false` |
| Which urgent work has nobody on it? | `priority IN (High, Critical) AND assignee = empty()` |
| What is stuck in the current sprint? | `sprint = currentSprint() AND blocked = true` |
| What changed since yesterday? | `updated >= now(-1d)` |
| What is due within a week? | `done = false AND dueDate <= now(+7d)` |
| Which issues mention signing in? | `text ~ "sign in"` |

`!=` and `NOT` include issues where the field is empty. `assignee != tim` therefore also finds issues without an assignee.

A custom field is called `cf.Name`, or `cf."Name with spaces"`.

## Sort, group and count

Saved queries, dashboards, query blocks and the search page also take these clauses. Write them in capitals:

```text
type = Bug AND done = false ORDER BY priority DESC
WHERE done = false GROUP BY status
SELECT COUNT, SUM(storypoints) WHERE done = true GROUP BY assignee
```

The [query language reference](../api-reference.md#query-language-reference) has every field, operator and function.

## Save a query

Save a query to use it again in a dashboard or a wiki page. You keep it to yourself or share it with a team or the organization. Whoever runs it sees only the issues they may open.
