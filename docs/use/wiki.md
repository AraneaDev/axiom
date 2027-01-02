# Wiki

A wiki space belongs to a team and holds pages and folders. Every page is stored as Markdown.

![A wiki page with the page tree on the left and its headings on the right](../images/app/wiki-dark.png)

## Write a page

Type `/` in the editor to add a block. Besides headings, lists, tables and images, there are blocks for:

- callouts and collapsible parts
- a table of contents
- a Mermaid diagram
- a single issue, a query or a whole dashboard

Several people can edit a page together and see each other's cursor. When an agent changes the page meanwhile, Axiom merges that change block by block.

## Show live results

A query block shows issues that are up to date each time someone opens the page. Each reader sees only what they may open themselves. In Markdown such a block is one line:

```text
:::query inline:"type = BUG AND done = false ORDER BY priority DESC":::
```

## Use a template

A new page can start from a template. Templates take variables between double braces, such as <code v-pre>{{now()}}</code> and <code v-pre>{{currentUser()}}</code>. Axiom fills them in when you create the page.

## Look back

**History** lists the versions of a page, compares them and restores an older one. **Export** saves a page as a file.

## Limit who can read it

Set permissions on the space for people or for team roles: view, edit or admin. You can restrict a single page further from its own menu.
