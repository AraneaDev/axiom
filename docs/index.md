---
layout: home
title: Axiom documentation
titleTemplate: false
hero:
  name: Axiom
  text: "Plan. Track. Document."
  tagline: "Issues, sprints and a wiki on your own server, for you and your agents."
  actions:
    - theme: brand
      text: Install
      link: /get-started/install
    - theme: alt
      text: Connect an agent
      link: /agents/connect
---

<div class="kn-frame">
<img src="./images/app/board-dark.png" width="1280" height="800" alt="A project board in Axiom with issues in columns, coloured by priority">
</div>
<div class="kn-caption">
<span>A project board. Every column is a status.</span>
<a href="./use/issues-and-boards">How issues and boards work</a>
</div>

## Install

You need Git and Docker with Docker Compose. Get the code, write an `.env` file with your secrets and start it:

```bash
git clone https://github.com/AraneaDev/axiom.git
cd axiom
docker compose up -d --build
```

[Install Axiom](./get-started/install.md) has the command that makes the secrets. The first account you register becomes the admin.

<div class="kn-tiles">
<div class="kn-tile">
<h3 class="kn-tile-title"><span aria-hidden="true" class="glyph">✓</span>Approvals</h3>
<img loading="lazy" src="./images/app/approval-dark.png" alt="A request from an agent to delete an issue, with buttons to approve and reject it">
<p>An agent that wants to delete something has to ask you first.</p>
<a class="kn-more" href="./agents/approvals">See what waits for you →</a>
</div>
<div class="kn-tile">
<h3 class="kn-tile-title"><span aria-hidden="true" class="glyph">≡</span>Wiki</h3>
<img loading="lazy" src="./images/app/wiki-dark.png" alt="A wiki page with the page tree on the left and its headings on the right">
<p>Markdown pages that several people can edit at once.</p>
<a class="kn-more" href="./use/wiki">Write a page →</a>
</div>
<div class="kn-tile">
<h3 class="kn-tile-title"><span aria-hidden="true" class="glyph">▽</span>Sprints</h3>
<img loading="lazy" src="./images/app/sprint-report-dark.png" alt="A sprint report with the numbers of committed and completed issues">
<p>Plan from the backlog, and see afterwards what got finished.</p>
<a class="kn-more" href="./use/sprints-and-roadmap">Plan a sprint →</a>
</div>
<div class="kn-tile">
<h3 class="kn-tile-title"><span aria-hidden="true" class="glyph">■</span>Dashboards</h3>
<img loading="lazy" src="./images/app/dashboard-dark.png" alt="A dashboard with two counts, a bar chart and a table">
<p>Counts, charts and lists from your own queries.</p>
<a class="kn-more" href="./use/dashboards">Make a dashboard →</a>
</div>
</div>

## Where to go next

- [What is Axiom?](./get-started/what-is-axiom.md)
- [Set up your first project](./get-started/first-project.md)
- [Write a query](./use/search-and-queries.md)
- [Link GitHub](./github/set-up.md)
- [All pages](./README.md)
