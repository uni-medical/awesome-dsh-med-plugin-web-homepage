#!/usr/bin/env node
// Builds the static component catalogue from pinned upstream commits.
//
//   npm run data:import                       # clone/fetch into ~/.cache and import
//   npm run data:import -- --source <git dir>  # use an existing clone of Sage-Med-Harness
//
// Inputs and commits are pinned in ../data/upstream-lock.json. Outputs:
//   public/data/components/index.json         list/search records (fetched at runtime)
//   public/data/components/detail/NNN.json    detail records, sharded by id
//   src/data/componentSummary.json            counts bundled into the app
//   ../data/component-import-report.json      provenance, link coverage and relation counts
//   ../data/evaluation-vocabulary.json        closed card vocabularies (checked against the English glossary)
//
// Two catalogues are merged: tools (entries.jsonl, linked to cards through the
// entry table) and paper mechanism plugins (paper-plugin-inventory.json, linked
// to their own QC cards by id suffix).

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";
import { pairIndexRecords, entryRepository } from "./lib/link-cards.mjs";
import { marketCardToCard, toComponentDetail, toComponentSummary, toPublicCard } from "./lib/public-fields.mjs";
import { shardOf } from "./lib/shard.mjs";
import { RELATION_TYPES, compactEdges, indexToCatalogueIds, installHint, relationsByComponent, requirementsIndex } from "./lib/relations.mjs";
import { collectVocabulary } from "./lib/vocabulary.mjs";
import { MECHANISM_ROLES, nativeMechanismRecords, paperRelationEdges, toPaperPluginDetail, toPaperPluginSummary } from "./lib/paper-plugins.mjs";

const SHARD_COUNT = 128;
/** Repositories are rendered as links and copied into `git clone`; anything else is dropped. */
const REPO_PATH = /^[\w.-]+\/[\w.-]+$/;
const frontendDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = resolve(frontendDir, "..");
const lock = JSON.parse(readFileSync(join(repoRoot, "data/upstream-lock.json"), "utf8"));

function argument(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

const git = (dir, args, encoding = "utf8") => execFileSync("git", ["-C", dir, ...args], { encoding, maxBuffer: 1024 * 1024 * 512 });

function prepareSource() {
  const given = argument("--source");
  const dir = resolve(given ?? join(homedir(), ".cache/medical-component-market/awesome-dsh-med-plugin"));
  if (!existsSync(join(dir, ".git")) && !existsSync(join(dir, "HEAD"))) {
    if (given) throw new Error(`--source ${dir} is not a git repository`);
    mkdirSync(dirname(dir), { recursive: true });
    execFileSync("git", ["clone", "--filter=blob:none", "--no-checkout", lock.cloneUrl, dir], { stdio: "inherit" });
  }
  const commits = [...new Set(Object.values(lock.sources).map(source => source.commit))];
  const missing = commits.filter(commit => { try { git(dir, ["cat-file", "-e", `${commit}^{commit}`]); return false; } catch { return true; } });
  if (missing.length) {
    const branches = [...new Set(Object.values(lock.sources).map(source => source.branch))];
    execFileSync("git", ["-C", dir, "fetch", "--filter=blob:none", "origin", ...branches], { stdio: "inherit" });
  }
  return dir;
}

function readSource(dir, source) {
  const bytes = git(dir, ["show", `${source.commit}:${source.path}`], "buffer");
  return source.path.endsWith(".gz") ? gunzipSync(bytes).toString("utf8") : bytes.toString("utf8");
}

const jsonLines = (text) => text.split("\n").filter(line => line.trim()).map(line => JSON.parse(line));

function writeJson(path, value) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(value)}\n`);
  return statSync(path).size;
}

function count(values) {
  const result = Object.create(null);
  for (const value of values) result[value] = (result[value] ?? 0) + 1;
  return Object.fromEntries(Object.entries(result).sort(([a], [b]) => a.localeCompare(b)));
}

function main() {
  const dir = prepareSource();
  const entries = jsonLines(readSource(dir, lock.sources.entries));
  const indexRecords = JSON.parse(readSource(dir, lock.sources.entryIndex)).entries;
  // Audit cards already bound to entry-index ids upstream.
  const cards = JSON.parse(readSource(dir, lock.sources.marketCards)).entries;
  const relationSource = JSON.parse(readSource(dir, lock.sources.relations));
  const paperEntries = JSON.parse(readSource(dir, lock.sources.paperPlugins)).entries;
  // Paper plugin cards are not in the rewritten upstream; their public fields are archived in this repository.
  const paperCardArchive = JSON.parse(readFileSync(join(repoRoot, lock.archives.paperCards.path), "utf8"));
  const paperRelationSource = JSON.parse(readSource(dir, lock.sources.paperRelations));
  const paperModelRelations = JSON.parse(readSource(dir, lock.sources.paperModelRelations)).graph?.relations ?? [];
  const commitDate = (commit) => git(dir, ["show", "-s", "--format=%cI", commit]).trim();

  const cardsByIndexId = new Map(cards.map(card => [card.entryId, card]));
  if (cardsByIndexId.size !== cards.length) throw new Error("duplicate card entryId values");
  const records = pairIndexRecords(entries, indexRecords);
  const status = new Map(entries.map(entry => [entry.id, cardsByIndexId.has(records.get(entry.id)?.id) ? "unique" : "unmatched"]));
  // Native DSH mechanisms that paper plugins may replace join the catalogue, so replacements can be drawn.
  const paperRoles = new Map(paperEntries.map(entry => [entry.id, entry.details?.harness?.role]));
  const natives = nativeMechanismRecords(paperRelationSource.nativeTargets ?? [], paperRelationSource.relations ?? [], paperRoles);
  const paperCatalogueIds = [...paperEntries.map(entry => entry.id), ...natives.map(native => native.summary.id)];
  const { edges, skipped: relationsSkipped } = paperRelationEdges(
    [...relationSource.relations, ...(paperRelationSource.relations ?? []), ...paperModelRelations],
    indexToCatalogueIds(records),
    paperCatalogueIds,
  );
  const relationsById = relationsByComponent(edges);
  const requirements = requirementsIndex(relationSource.externalRequirements);
  const publicCards = [];

  const summaries = [];
  // Prototype-free objects: an upstream id such as "__proto__" must stay an ordinary key.
  const shards = Array.from({ length: SHARD_COUNT }, () => Object.create(null));
  const invalidRepository = [];
  for (const entry of [...entries].sort((a, b) => a.id.localeCompare(b.id))) {
    const card = cardsByIndexId.get(records.get(entry.id)?.id);
    const publicCard = card ? toPublicCard(marketCardToCard(card), undefined) : null;
    if (publicCard) publicCards.push(publicCard);
    const repo = entryRepository(entry, records.get(entry.id));
    if (!REPO_PATH.test(repo)) { invalidRepository.push(entry.id); continue; }
    summaries.push(toComponentSummary(entry, repo, publicCard));
    const detail = toComponentDetail(entry, records.get(entry.id), repo, publicCard, status.get(entry.id));
    shards[shardOf(entry.id, SHARD_COUNT)][entry.id] = { ...detail, install: installHint(records.get(entry.id), requirements), relations: relationsById.get(entry.id) ?? [] };
  }

  // Paper mechanism plugins: their own cards, linked by id suffix.
  const entryIds = new Set(entries.map(entry => entry.id));
  const collisions = paperEntries.filter(entry => entryIds.has(entry.id)).map(entry => entry.id);
  if (collisions.length) throw new Error(`paper plugin ids collide with catalogue ids: ${collisions.slice(0, 5).join(", ")}`);
  const paperStats = { entries: paperEntries.length, linked: paperEntries.filter(entry => paperCardArchive.cards[entry.id]).length };
  const paperUpstream = { repository: lock.repository, commit: lock.sources.paperPlugins.commit, linkRef: lock.linkRef };
  for (const entry of [...paperEntries].sort((a, b) => a.id.localeCompare(b.id))) {
    const archived = paperCardArchive.cards[entry.id];
    const publicCard = archived ? { ...archived, footer: [] } : null;
    if (publicCard) publicCards.push(publicCard);
    summaries.push(toPaperPluginSummary(entry, lock.repository, publicCard));
    shards[shardOf(entry.id, SHARD_COUNT)][entry.id] = { ...toPaperPluginDetail(entry, paperUpstream, publicCard), relations: relationsById.get(entry.id) ?? [] };
  }
  for (const native of natives) {
    if (entryIds.has(native.summary.id)) throw new Error(`native mechanism id collides with a catalogue id: ${native.summary.id}`);
    summaries.push(native.summary);
    shards[shardOf(native.summary.id, SHARD_COUNT)][native.summary.id] = { ...native.detail, relations: relationsById.get(native.summary.id) ?? [] };
  }

  const upstream = Object.fromEntries(Object.entries(lock.sources).map(([name, source]) => [name, { ...source, committedAt: commitDate(source.commit) }]));
  const outputDir = join(frontendDir, "public/data/components");
  rmSync(outputDir, { recursive: true, force: true });
  const positionById = new Map(summaries.map((item, position) => [item.id, position]));
  const relations = { types: RELATION_TYPES, edges: compactEdges(edges, positionById) };
  const indexBytes = writeJson(join(outputDir, "index.json"), { schemaVersion: "2", repository: lock.repository, upstream, components: summaries, relations });
  writeFileSync(join(repoRoot, "data/evaluation-vocabulary.json"), `${JSON.stringify(collectVocabulary(publicCards), null, 2)}\n`);
  let detailBytes = 0;
  let largestShard = 0;
  shards.forEach((shard, index) => {
    const size = writeJson(join(outputDir, "detail", `${String(index).padStart(3, "0")}.json`), { schemaVersion: "2", shard: index, components: shard });
    detailBytes += size;
    largestShard = Math.max(largestShard, size);
  });

  const evaluated = summaries.filter(item => item.risk !== null);
  const summary = {
    schemaVersion: "2",
    // Components as the paper counts them; native DSH controls are capability-map nodes only.
    total: summaries.filter(item => !item.native).length,
    evaluated: evaluated.length,
    byType: count(summaries.filter(item => !item.native).map(item => item.type)),
    byGroup: count(summaries.map(item => item.group)),
    byRisk: count(evaluated.map(item => item.risk)),
    byMechanism: count(summaries.filter(item => item.mechanism && !item.native).map(item => item.mechanism)),
    papers: new Set(summaries.map(item => item.paper).filter(Boolean)).size,
    // Paper layers: domain resources (tools) and runtime control plugins; native DSH controls are graph nodes only.
    layers: {
      domainResources: summaries.filter(item => !item.mechanism && !item.native).length,
      runtimeControls: summaries.filter(item => item.mechanism && !item.native).length,
      baseControls: summaries.filter(item => item.native).length,
    },
    upstream: Object.fromEntries(Object.entries(upstream).map(([name, source]) => [name, { branch: source.branch, commit: source.commit, committedAt: source.committedAt }])),
  };
  writeJson(join(frontendDir, "src/data/componentSummary.json"), summary);

  const idsWith = (outcome) => entries.filter(entry => status.get(entry.id) === outcome).map(entry => entry.id);
  const frontendCommit = execFileSync("git", ["-C", repoRoot, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  const report = {
    schemaVersion: 1,
    frontendBaseCommit: frontendCommit,
    upstreamRepository: lock.repository,
    upstream,
    counts: {
      entries: entries.length,
      entryIndexRecords: indexRecords.length,
      entriesPairedWithIndex: records.size,
      cards: cards.length,
      exported: summaries.length,
      evaluatedExported: evaluated.length,
      skippedInvalidRepository: invalidRepository.length,
    },
    link: {
      rule: "Cards come from market-user-cards.json, bound upstream to entry-index ids; an entry takes the card of its paired entry-index record.",
      unique: idsWith("unique").length,
      unmatched: idsWith("unmatched").length,
      coverage: Number((idsWith("unique").length / entries.length).toFixed(4)),
      unmatchedEntryIds: idsWith("unmatched"),
      upstreamUnresolved: JSON.parse(readSource(dir, lock.sources.marketCards)).unresolved ?? [],
    },
    relations: {
      source: lock.sources.relations.path,
      upstreamRelations: relationSource.relations.length,
      catalogueEdges: edges.length,
      byType: count(edges.map(edge => edge.type)),
      componentsWithRelations: relationsById.size,
      skipped: relationsSkipped,
      componentsWithInstallHint: [...records.keys()].filter(id => installHint(records.get(id), requirements)).length,
    },
    paperPlugins: {
      source: lock.sources.paperPlugins.path,
      cards: lock.archives.paperCards.path,
      ...paperStats,
      byRole: count(paperEntries.map(entry => (MECHANISM_ROLES.includes(entry.details?.harness?.role) ? entry.details.harness.role : "unknown"))),
      papers: new Set(paperEntries.map(entry => entry.source?.label).filter(Boolean)).size,
      relationSources: [lock.sources.paperRelations.path, `${lock.sources.paperModelRelations.path} (graph.relations)`],
      nativeMechanisms: natives.map(native => native.summary.id),
      edgesTouchingPaperPlugins: count(edges.filter(edge => paperCatalogueIds.includes(edge.from) || paperCatalogueIds.includes(edge.to)).map(edge => edge.type)),
    },
    outputs: {
      indexBytes,
      detailShards: SHARD_COUNT,
      detailBytes,
      largestShardBytes: largestShard,
    },
  };
  writeJson(join(repoRoot, "data/component-import-report.json"), report);
  writeFileSync(join(repoRoot, "data/component-import-report.json"), `${JSON.stringify(report, null, 2)}\n`);

  console.log(`entries ${entries.length} · cards ${cards.length} · with card ${report.link.unique} (${(report.link.coverage * 100).toFixed(1)}%) · without ${report.link.unmatched}`);
  console.log(`paper plugins ${paperEntries.length} · archived cards ${paperStats.linked}`);
  console.log(`relations ${edges.length} edges across ${relationsById.size} components`);
  console.log(`index ${(indexBytes / 1e6).toFixed(2)} MB · details ${(detailBytes / 1e6).toFixed(2)} MB in ${SHARD_COUNT} shards (largest ${(largestShard / 1e3).toFixed(0)} KB)`);
}

main();
