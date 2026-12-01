# Sage-Med-Harness (书生·青囊) frontend

This directory contains the Vite + React site deployed by GitHub Pages: the home page, the component ecosystem (`/marketplace`), the capability map (`/graph`) and settings.

## Data boundary

- The catalogue is generated at build-preparation time from pinned commits of [`uni-medical/Sage-Med-Harness`](https://github.com/uni-medical/Sage-Med-Harness). Commits and paths are pinned in `../data/upstream-lock.json`; provenance, counts and link coverage are written to `../data/component-import-report.json`.
- Generated files are committed so GitHub Pages builds do not need access to the upstream repository:
  - `public/data/components/index.json`: list, search and capability-map records (fetched at runtime).
  - `public/data/components/detail/NNN.json`: detail records in 128 shards, fetched when a detail dialog opens.
  - `src/data/componentSummary.json`: counts bundled into the app (home page).
- Search, filters and the capability map run in the browser. The site does not call GitHub or a runtime API.

### Audit cards

Audit cards for the domain resources come from `integrate:integrations/shusheng-qingnang/data/market-user-cards.json`, which upstream binds to entry-index ids. Each catalogue entry is paired with its entry-index record (by id, then by provider and name, then by repository provider and definition-file path; see `pairIndexRecords` in `scripts/lib/link-cards.mjs`) and takes that record's card. 10,423 of 10,425 entries have a card; the import report lists the rest.

Only public card fields are exported (see `scripts/lib/public-fields.mjs`); card footers and reviewer reasons are not. Card text is shown in Chinese as published upstream.

### Runtime control plugins

`integrate:data/paper-plugin-inventory.json` lists the 432 runtime control plugins generated from papers. Each has a harness role (`details.harness.role`): execution orchestration, context and memory, permission governance, or evaluation and feedback. They get a domain group like tools (from the source paper's title, then the card's function subcategories), keep their source paper, and link the source file pinned under `data/formal-inventory/plugins/`. Their audit cards are not in the rewritten upstream repository; the public card fields are archived in `data/paper-plugin-cards.archive.json` (from `user-card-taxonomy-20261112@cf9572b`). They install with `sagemed-cli install "<id>"` like any other component.

Two native DSH controls (`dsh-agent-loop`, `dsh-sandbox-policy`) that paper plugins can replace are capability-map nodes only: they are not counted as components and do not appear in the list or filters, so totals match the paper (10,857 components; 440 Harness Plugins).

The component ecosystem shows a coverage panel (domain resources plus the four runtime control classes). Each cell selects a layer (`layer=capability` or `mech=<class>`); layer and domain counts follow each other and the other filters.

### Capability map

The upstream data carries no dependency or call relations. The capability map ranks catalogue records against a task description, merges records that share a name ("×N source records"), and draws other candidates from the same search around the selected one by shared vocabulary. The page labels these as "candidates from the same search, not catalogue relations". Chinese queries are expanded to English terms through `src/data/queryAliases.ts`; the matched Chinese phrases are kept as terms too, so they also match the Chinese descriptions of mechanism plugins.

## Refresh the catalogue

```bash
npm run data:import                                      # clone/fetch into ~/.cache and import
npm run data:import -- --source /path/to/Sage-Med-Harness   # reuse an existing clone
```

To move to newer upstream data, update the commits in `../data/upstream-lock.json`, run the import, review `../data/component-import-report.json`, and commit the regenerated files. The output is deterministic for a given lock file and frontend commit.

## Local development

```bash
npm ci
npm run dev
```

With the repository base path configured, open `http://localhost:5173/sage-med-harness-homepage/`.

## Verify

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Appearance

The site starts in dark mode. The sun/moon control or Appearance in Settings switches the entire site to daylight mode, saved with the browser-local v1 preferences. `public/theme-init.js` applies the saved theme before the stylesheet loads; `src/styles/theme.css` defines daylight colour roles and existing CSS fallbacks keep the dark palette.

The plan ("方案") is a shortlist stored in the browser under `medical-workbench.plan.v1`. It can be copied as a sagemed-cli install script, and moved to another browser or person without a backend:

- **Share link**: `…/marketplace?plan=<base64url JSON array of component ids>`. Opening it shows a confirmation bar (add to / replace my plan / ignore); the parameter is then removed from the URL.
- **File**: "Export file" downloads `medical-component-plan-YYYY-MM-DD.json` (`{ kind: "medical-component-plan", version: 1, items }`); "Import file" reads it back.

Imported ids are resolved against the current catalogue; ids that no longer exist are reported and skipped. Personal collections and research comparison from the earlier repository browser were removed; `/collections` and `/research` redirect to `/marketplace`.

The doctor-researcher hero is an AI-generated fictional editorial image. It does not depict a real clinician, patient, institution, or clinical result.

Pushing `main` runs `.github/workflows/deploy-pages.yml` and publishes `dist/` to the repository's GitHub Pages site.
