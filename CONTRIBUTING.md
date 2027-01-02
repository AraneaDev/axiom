# Contributing

## Setup

You need Docker with Docker Compose, and Node.js 24 or newer.

```bash
git clone https://github.com/AraneaDev/axiom.git
cd axiom
npm ci                      # also sets up the commit hooks
npm --prefix frontend ci
npm run docker:dev          # the whole app on http://localhost:7000
npm run db:seed             # demo data, in a second terminal
```

Sign in as `tim` with `password123`. [Set up a development environment](https://axiom.aranea.dev/getting-started) explains each step.

| Folder | Contents |
|---|---|
| `src/` | Express API, actions, services and the MCP server |
| `frontend/` | React app |
| `prisma/` | Database schema and migrations |
| `e2e/` | Playwright tests |
| `docs/` | The pages of [axiom.aranea.dev](https://axiom.aranea.dev), in Markdown |
| `website/` | VitePress settings that turn `docs/` into that site |

## Checks

```bash
npm run check                          # types, lint, format and backend tests
npm --prefix frontend run test:run     # frontend tests
npm run e2e                            # browser tests, on the running dev stack
```

After a change in how something looks, `npm run screenshots -- --out <folder>` takes a picture of every screen in both themes. It also fails when a page logs an error or scrolls sideways.

## Pull request titles

The changelog and the next version come from the titles, so each one starts with a type: `feat: add a calendar view`. The types are `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore` and `revert`. Your commits follow the same rule.

## Documentation

`npm --prefix website run dev` shows the site while you write. Add a new page to `docs/README.md`, which is also the menu. `node scripts/check-doc-kit.mjs` checks the texts against the [writing rules](https://ui-kit.aranea.dev/writing.html).

The banner, the marked parts of `README.md` and `website/kit/` come from [aranea-marketplace](https://github.com/AraneaDev/aranea-marketplace). Change them there.
