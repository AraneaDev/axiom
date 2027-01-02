# Issues and boards

## Issues

An issue is a task, bug, story or epic with a priority from low to critical. The panel beside the text holds the rest: assignee, sprint, story points, due date, labels, a parent and logged time.

![An issue with its details in the panel on the right](../images/app/issue-dark.png)

Descriptions and comments are Markdown. Mention a person with `@` to notify them. Watch an issue to hear about later changes.

Link issues to show that one blocks another. You can then search for `blocked = true`, as [Search and queries](search-and-queries.md) explains.

## The issue list

The list filters, sorts and exports to CSV. Save a filter you use often under a name. Select several issues to change them in one go.

## The board

Every column is a status. Choose **Columns** to add, rename and reorder them, and to set two things per column:

- **Done column.** Issues in it count as finished in reports and in `done = true`.
- **Limit.** The board shows when a column holds more issues than you agreed on.

**Group by** splits the board into lanes. **Color by** marks each card by priority or type.

## Rules for moving issues

Without rules, an issue can move to any column. In the project's settings you can change that:

- **Workflows** limit where an issue can go from a column. A column without a rule stays free.
- **Approvals** ask people to sign off before an issue goes from one column to another.

These approvals are about issues. Calls from agents have [their own approvals](../agents/approvals.md).

## Fields, templates and forms

Also in the project's settings:

- **Custom fields** hold text, a number, a date, a person, or one or more choices from a list.
- **Templates** fill in a new issue.
- **Forms** have a public address where people without an account can send you a request. Submissions arrive under **Intake**.
