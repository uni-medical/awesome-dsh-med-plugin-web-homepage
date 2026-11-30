# Sage-Med-Harness (书生·青囊) homepage

Public homepage of Sage-Med-Harness (书生·青囊) and its unified medical component ecosystem, built from [`uni-medical/awesome-dsh-med-plugin`](https://github.com/uni-medical/awesome-dsh-med-plugin). It covers domain resources (Skills, MCP tools, CLIs and Harness Plugins) and the four classes of runtime controls (execution orchestration, context and memory, permission governance, evaluation and feedback), with per-component evaluation cards, and explains how the co-evolving meta-harness composes them into task-specific medical agents. It is a static Vite + React site; search, filters and the capability map run in the browser.

## Routes

- `/` — homepage
- `/marketplace` — component ecosystem (search, filters, detail dialog with evaluation card)
- `/graph` — capability map (task search, candidate list, same-search candidate graph)
- `/settings` — appearance, language, density, motion, local data

The catalogue is imported from pinned upstream commits; see `frontend/README.md` for the import step and how evaluation cards are linked.

## Local development

```bash
cd frontend
npm install
npm run dev
```

The site does not request GitHub at runtime. Future backend boundaries are documented in `docs/backend-integration.md`.
