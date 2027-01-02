# Dashboards

A dashboard shows the results of your queries on one page. Open **Dashboards**, create one and add widgets to it, up to 24.

![A dashboard with two counts, a bar chart and a table](../images/app/dashboard-dark.png)

| Widget | Shows | Example query |
|---|---|---|
| Count | One number | `type = Bug AND done = false` |
| Table | Issues with their details | `ORDER BY updated DESC` |
| List | Issues, one per line | `priority = Critical AND done = false` |
| Bar chart | A bar per group | `WHERE done = false GROUP BY status` |
| Sprint overview | How a sprint is going | None, you pick the project |

A bar chart needs `GROUP BY` in its query. [Search and queries](search-and-queries.md) explains the syntax.

## Share it

A dashboard is private until you share it with a team or an organization. Everyone who opens it sees results with their own rights, so two people can see different numbers in the same widget.

You can also put a dashboard in a wiki page: type `/` in the editor and choose **Dashboard**.
