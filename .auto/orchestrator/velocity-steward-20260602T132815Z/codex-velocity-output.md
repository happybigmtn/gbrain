OpenAI Codex v0.136.0
--------
workdir: /srv/dev/repos/gbrain
model: gpt-5.5
provider: openai
approval: never
sandbox: danger-full-access
reasoning effort: xhigh
reasoning summaries: none
session id: 019e8961-0301-7490-b3b9-bfad27bef0df
--------
user
Hermes velocity steward: the last four-hour grade for this repo is C (activity exists, but no landed commit closed the loop in this window). Pick the highest-priority next development step already implied by the repo docs, Kanban board, gbrain/project page, or current dirty state. Implement one narrow slice, run focused validation, and commit only verified repo changes. Do not merely list issues or write a status report. The required deliverable is either a verified commit/PR-ready patch or a blocker artifact that proves credentials, external access, or a product decision is required. If the repo is dirty, first inspect git status and recent commits. Treat existing uncommitted changes as user or other-worker work. Do not revert, overwrite, clean, or stash them unless the change is clearly yours from this run. Either adopt the dirty state only when it is clearly the highest-priority active work and continue it to a verified commit, or write the blocker artifact explaining why it cannot be safely owned. Do not ask the human unless the blocker is credentials, missing external access, or a product decision. Attention context at 2026-06-02T13:28:15.872548-04:00: Uncommitted work remains: M TODOS.md; M src/core/engine.ts; M src/core/operations.ts; M src/core/pglite-engine.ts; plus 5 more.
codex
I’ll first inspect the dirty tree and recent commit history, then decide whether the active uncommitted work is safe to adopt or whether there’s a smaller repo-implied slice I can own cleanly.
exec
/bin/bash -lc 'git log --oneline -8' in /srv/dev/repos/gbrain
 succeeded in 0ms:
f004a27 v0.35.1.1: longmemeval fix wave (adapter + slug + gateway-wire) (#1056)
3933eb6 v0.35.1.0: embedder shootout prereqs (pricing + gateway export + --resume-from) (#1055)
baf1a47 v0.35.0.0 feat: ZeroEntropy zembed-1 + zerank-2 reranker (#1008)
24881f6 v0.34.4.0 fix(embed): cursor-paginated --stale hardening wave (D2/D3/D4/D6/D7/D8 + regression test) (#991)
668254b v0.34.3.0 fix: supervisor treats code=0 watchdog exits as crashes (#1003)
3325b40 v0.34.2.0 fix(import): path-based checkpoint resume — kills parallel-drop + failed-file-skip + sort-flip bugs (#988)
488e482 v0.34.1.0 fix(mcp): MCP fix wave — source-isolation P0 + PKCE DCR + federated_read + 3 more (#996)
cdfc210 v0.34.0.0 feat: Cathedral III — recursive code intelligence + Leiden clusters + eval gate (#994)

exec
/bin/bash -lc 'git status --short' in /srv/dev/repos/gbrain
 succeeded in 0ms:
 M TODOS.md
 M src/core/engine.ts
 M src/core/operations.ts
 M src/core/pglite-engine.ts
 M src/core/postgres-engine.ts
 M src/core/think/gather.ts
 M src/core/think/index.ts
 M test/e2e/source-isolation-pglite.test.ts
?? .auto/
?? .gbrain-source

codex
The tree has a focused dirty set around core engine/operation routing plus one source-isolation E2E and `TODOS.md`. I’m going to read the diffs before touching anything so I don’t claim or disturb another worker’s changes blindly.
  → Inspect dirty state and repo guidance to identify a safe narrow slice
  • Implement only the owned slice without overwriting unrelated work
  • Run focused validation for the slice
  • Commit verified changes or create a blocker artifact
exec
/bin/bash -lc 'git diff --name-only' in /srv/dev/repos/gbrain
 succeeded in 0ms:
TODOS.md
src/core/engine.ts
src/core/operations.ts
src/core/pglite-engine.ts
src/core/postgres-engine.ts
src/core/think/gather.ts
src/core/think/index.ts
test/e2e/source-isolation-pglite.test.ts

exec
/bin/bash -lc 'git diff --stat' in /srv/dev/repos/gbrain
 succeeded in 0ms:
 TODOS.md                                 |   2 +-
 src/core/engine.ts                       |   8 ++
 src/core/operations.ts                   |   5 ++
 src/core/pglite-engine.ts                |  53 ++++++++++++-
 src/core/postgres-engine.ts              |  32 +++++++-
 src/core/think/gather.ts                 |  16 +++-
 src/core/think/index.ts                  |   5 ++
 test/e2e/source-isolation-pglite.test.ts | 123 ++++++++++++++++++++++++++++++-
 8 files changed, 233 insertions(+), 11 deletions(-)

exec
/bin/bash -lc 'find .auto -maxdepth 3 -type f -print' in /srv/dev/repos/gbrain
 succeeded in 0ms:
.auto/orchestrator/velocity-steward-20260602T132815Z/velocity-prompt.md
.auto/orchestrator/velocity-steward-20260602T132815Z/run-codex-velocity.sh
.auto/orchestrator/velocity-steward-20260602T132815Z/codex-velocity-output.md

exec
/bin/bash -lc 'ls -la .gbrain-source .auto' in /srv/dev/repos/gbrain
 succeeded in 0ms:
-rw-r--r-- 1 dev dev    7 Jun  1 05:52 .gbrain-source

.auto:
total 12
drwxrwxr-x  3 dev dev 4096 Jun  2 17:28 .
drwxr-xr-x 16 dev dev 4096 Jun  2 17:28 ..
drwxrwxr-x  3 dev dev 4096 Jun  2 17:28 orchestrator

codex
The dirty files look like one coherent feature or fix rather than scatter: engine source metadata, operation/gather behavior, and an E2E. I’m checking the exact intent now, including the orchestration note, before deciding whether to finish and commit it.
exec
/bin/bash -lc 'git diff -- TODOS.md' in /srv/dev/repos/gbrain
 succeeded in 0ms:
diff --git a/TODOS.md b/TODOS.md
index 77dfaeb..a9383ba 100644
--- a/TODOS.md
+++ b/TODOS.md
@@ -9,7 +9,7 @@
 
 ## MCP fix wave follow-ups (v0.34.1)
 
-- [ ] **v0.34.x: Source-scope `takes_*` ops (pre-existing leak surfaced during v0.34.1 adversarial review).** `takes_list`, `takes_search`, `takes_scorecard`, `takes_calibration` in `src/core/operations.ts:1248-1335` thread `ctx.takesHoldersAllowList` but never `ctx.sourceId`. An auth'd OAuth client scoped to `source_id='canon-a'` can call `takes_list --page_slug=foo` (slug in `canon-b`) and read takes attached to foreign-source pages. Pre-existing, not introduced by v0.34.1, but the wave was framed as "P0 source-isolation seal on the read path" and `takes_*` surfaces were missed. Fix: extend `TakesListOpts` in `src/core/engine.ts:186` with `sourceId?: string` + `sourceIds?: string[]`; thread `sourceScopeOpts(ctx)` at each op handler; engine `listTakes`/`searchTakes` filter via the `pages` JOIN.
+- [x] **v0.34.x: Source-scope `takes_*` ops (pre-existing leak surfaced during v0.34.1 adversarial review).** `takes_list`, `takes_search`, `takes_scorecard`, `takes_calibration` in `src/core/operations.ts:1248-1335` thread `ctx.takesHoldersAllowList` but never `ctx.sourceId`. An auth'd OAuth client scoped to `source_id='canon-a'` can call `takes_list --page_slug=foo` (slug in `canon-b`) and read takes attached to foreign-source pages. Pre-existing, not introduced by v0.34.1, but the wave was framed as "P0 source-isolation seal on the read path" and `takes_*` surfaces were missed. Fixed by extending takes option types with `sourceId`/`sourceIds`, threading `sourceScopeOpts(ctx)` through the handlers and `think` gather path, filtering engines through the owning `pages.source_id`, and adding PGLite regression coverage for scalar and federated scope.
 
 - [ ] **v0.34.x: Extend `sourceScopeOpts(ctx)` to the 14 read-side ops PR #861 didn't touch.** `get_page`, `get_tags`, `get_links`, `get_backlinks`, `get_timeline`, `list_files`, `get_file`, and the four `takes_*` ops (above) still use the v0.31.8-era `const sourceOpts = ctx.sourceId ? { sourceId: ctx.sourceId } : {}` pattern. NOT a leak (scalar `ctx.sourceId` IS threaded), but federated_read (#876, `ctx.auth?.allowedSources`) is silently dropped. A "WeCare L3 dept" client gets correct federated results from `search`/`query`/`list_pages`/`traverse_graph`/`find_experts` but only sees its scalar `source_id` for `get_page`/`get_tags`/etc. Fix: route all 14 sites through `sourceScopeOpts(ctx)`.
 

exec
/bin/bash -lc 'git diff -- src/core/think/gather.ts src/core/think/index.ts test/e2e/source-isolation-pglite.test.ts' in /srv/dev/repos/gbrain
 succeeded in 0ms:
diff --git a/src/core/think/gather.ts b/src/core/think/gather.ts
index 11fcc3d..c2f5f8b 100644
--- a/src/core/think/gather.ts
+++ b/src/core/think/gather.ts
@@ -34,6 +34,9 @@ export interface ThinkGatherOpts {
   questionEmbedding?: Float32Array;
   /** When set, MCP-bound calls forward this allow-list to takes_search. Local CLI leaves unset. */
   takesHoldersAllowList?: string[];
+  /** Source scope for multi-source brains. `sourceIds` wins over `sourceId`. */
+  sourceId?: string;
+  sourceIds?: string[];
 }
 
 export interface ThinkGatherResult {
@@ -110,6 +113,8 @@ export async function runGather(
   const pagesPromise = hybridSearch(engine, opts.question, {
     limit: gatherLimit,
     expansion: false,  // think provides its own anchor + graph context; no need for re-expansion
+    sourceId: opts.sourceId,
+    sourceIds: opts.sourceIds,
   }).catch((e) => {
     process.stderr.write(`[think.gather] hybrid stream failed: ${(e as Error).message}\n`);
     return [] as SearchResult[];
@@ -118,6 +123,8 @@ export async function runGather(
   // Stream 2: keyword search across takes.
   const takesKwPromise = engine.searchTakes(opts.question, {
     limit: takesLimit,
+    sourceId: opts.sourceId,
+    sourceIds: opts.sourceIds,
     takesHoldersAllowList: opts.takesHoldersAllowList,
   }).catch((e) => {
     process.stderr.write(`[think.gather] takes-keyword stream failed: ${(e as Error).message}\n`);
@@ -128,6 +135,8 @@ export async function runGather(
   const takesVecPromise: Promise<TakeHit[]> = opts.questionEmbedding
     ? engine.searchTakesVector(opts.questionEmbedding, {
         limit: takesLimit,
+        sourceId: opts.sourceId,
+        sourceIds: opts.sourceIds,
         takesHoldersAllowList: opts.takesHoldersAllowList,
       }).catch((e) => {
         process.stderr.write(`[think.gather] takes-vector stream failed: ${(e as Error).message}\n`);
@@ -137,7 +146,12 @@ export async function runGather(
 
   // Stream 4: graph walk (anchor only).
   const graphPromise: Promise<string[]> = opts.anchor
-    ? engine.traversePaths(opts.anchor, { depth: graphDepth, direction: 'both' })
+    ? engine.traversePaths(opts.anchor, {
+        depth: graphDepth,
+        direction: 'both',
+        sourceId: opts.sourceId,
+        sourceIds: opts.sourceIds,
+      })
         .then(paths => {
           const slugs = new Set<string>([opts.anchor!]);
           for (const p of paths) {
diff --git a/src/core/think/index.ts b/src/core/think/index.ts
index f083263..825ba71 100644
--- a/src/core/think/index.ts
+++ b/src/core/think/index.ts
@@ -47,6 +47,9 @@ export interface RunThinkOpts {
   until?: string;
   /** When set, MCP-bound calls forward this to the gather phase (server-side filter). */
   takesHoldersAllowList?: string[];
+  /** Source scope for multi-source brains. `sourceIds` wins over `sourceId`. */
+  sourceId?: string;
+  sourceIds?: string[];
   /** Inject an LLM client (for tests). Defaults to a fresh Anthropic SDK client. */
   client?: ThinkLLMClient;
   /** Inject a question-embedding function. When omitted, vector takes search is skipped. */
@@ -188,6 +191,8 @@ export async function runThink(
     question: opts.question,
     anchor: opts.anchor,
     questionEmbedding,
+    sourceId: opts.sourceId,
+    sourceIds: opts.sourceIds,
     takesHoldersAllowList: opts.takesHoldersAllowList,
   });
 
diff --git a/test/e2e/source-isolation-pglite.test.ts b/test/e2e/source-isolation-pglite.test.ts
index 71567d8..c172f04 100644
--- a/test/e2e/source-isolation-pglite.test.ts
+++ b/test/e2e/source-isolation-pglite.test.ts
@@ -20,6 +20,9 @@ import { PGLiteEngine } from '../../src/core/pglite-engine.ts';
 import { resetPgliteState } from '../helpers/reset-pglite.ts';
 
 let engine: PGLiteEngine;
+let defaultAliceId: number;
+let srcBAliceId: number;
+let srcBBobId: number;
 
 beforeAll(async () => {
   engine = new PGLiteEngine();
@@ -43,13 +46,14 @@ beforeEach(async () => {
   // upsertChunks is needed because searchKeyword scans content_chunks, not
   // pages.compiled_truth directly. Each page gets one chunk that mirrors
   // its compiled_truth so search-by-keyword has something to find.
-  await engine.putPage('people/alice', {
+  const aliceA = await engine.putPage('people/alice', {
     type: 'person',
     title: 'Alice Source-A',
     compiled_truth: 'Alice works on widgets in source A. Important context here.',
     timeline: '',
     frontmatter: {},
   }, { sourceId: 'default' });
+  defaultAliceId = aliceA.id;
   await engine.upsertChunks('people/alice', [{
     chunk_index: 0,
     chunk_text: 'Alice works on widgets in source A. Important context here.',
@@ -57,13 +61,14 @@ beforeEach(async () => {
     token_count: 12,
   }], { sourceId: 'default' });
 
-  await engine.putPage('people/alice', {
+  const aliceB = await engine.putPage('people/alice', {
     type: 'person',
     title: 'Alice Source-B',
     compiled_truth: 'Alice works on gadgets in source B. Important context here.',
     timeline: '',
     frontmatter: {},
   }, { sourceId: 'src-b' });
+  srcBAliceId = aliceB.id;
   await engine.upsertChunks('people/alice', [{
     chunk_index: 0,
     chunk_text: 'Alice works on gadgets in source B. Important context here.',
@@ -71,19 +76,49 @@ beforeEach(async () => {
     token_count: 12,
   }], { sourceId: 'src-b' });
 
-  await engine.putPage('people/bob', {
+  const bobB = await engine.putPage('people/bob', {
     type: 'person',
     title: 'Bob Source-B Only',
     compiled_truth: 'Bob lives only in source B. Important context here.',
     timeline: '',
     frontmatter: {},
   }, { sourceId: 'src-b' });
+  srcBBobId = bobB.id;
   await engine.upsertChunks('people/bob', [{
     chunk_index: 0,
     chunk_text: 'Bob lives only in source B. Important context here.',
     chunk_source: 'compiled_truth',
     token_count: 11,
   }], { sourceId: 'src-b' });
+
+  await engine.addTakesBatch([
+    {
+      page_id: defaultAliceId,
+      row_num: 1,
+      claim: 'Default Alice widget bet should stay in source A',
+      kind: 'bet',
+      holder: 'world',
+      weight: 0.8,
+    },
+    {
+      page_id: srcBAliceId,
+      row_num: 1,
+      claim: 'Source B Alice gadget bet should stay in source B',
+      kind: 'bet',
+      holder: 'world',
+      weight: 0.2,
+    },
+    {
+      page_id: srcBBobId,
+      row_num: 1,
+      claim: 'Source B Bob gadget hunch should stay in source B',
+      kind: 'hunch',
+      holder: 'world',
+      weight: 0.7,
+    },
+  ]);
+  await engine.resolveTake(defaultAliceId, 1, { quality: 'correct', resolvedBy: 'test' });
+  await engine.resolveTake(srcBAliceId, 1, { quality: 'incorrect', resolvedBy: 'test' });
 });
 
 describe('v0.34.1 source-isolation regression (#861)', () => {
@@ -264,4 +299,86 @@ describe('v0.34.1 source-isolation regression (#861)', () => {
       expect(r.source_id).toBe('default');
     }
   });
+
+  test('takes_list with sourceId scopes same-slug pages', async () => {
+    const takes = await engine.listTakes({ page_slug: 'people/alice', sourceId: 'src-b' });
+    expect(takes).toHaveLength(1);
+    expect(takes[0].page_id).toBe(srcBAliceId);
+    expect(takes[0].claim).toContain('source B');
+  });
+
+  test('takes_search with sourceIds returns only federated sources', async () => {
+    const defaultOnly = await engine.searchTakes('Source B Alice', { sourceIds: ['default'] });
+    expect(defaultOnly).toHaveLength(0);
+
+    const srcBOnly = await engine.searchTakes('Source B Alice', { sourceIds: ['src-b'] });
+    expect(srcBOnly.length).toBeGreaterThan(0);
+    for (const hit of srcBOnly) {
+      expect(hit.page_slug === 'people/alice' || hit.page_slug === 'people/bob').toBe(true);
+      expect(hit.claim).toContain('Source B');
+    }
+  });
+
+  test('takes_scorecard and takes_calibration honor source scope', async () => {
+    const defaultCard = await engine.getScorecard({ sourceId: 'default' }, undefined);
+    expect(defaultCard.total_bets).toBe(1);
+    expect(defaultCard.correct).toBe(1);
+    expect(defaultCard.incorrect).toBe(0);
+
+    const srcBCard = await engine.getScorecard({ sourceId: 'src-b' }, undefined);
+    expect(srcBCard.total_bets).toBe(1);
+    expect(srcBCard.correct).toBe(0);
+    expect(srcBCard.incorrect).toBe(1);
+
+    const defaultBuckets = await engine.getCalibrationCurve({ sourceId: 'default' }, undefined);
+    expect(defaultBuckets.reduce((sum, b) => sum + b.n, 0)).toBe(1);
+    const srcBBuckets = await engine.getCalibrationCurve({ sourceId: 'src-b' }, undefined);
+    expect(srcBBuckets.reduce((sum, b) => sum + b.n, 0)).toBe(1);
+  });
+
+  test('takes MCP handlers thread ctx.sourceId and ctx.auth.allowedSources', async () => {
+    const { operations } = await import('../../src/core/operations.ts');
+    const takesList = operations.find(o => o.name === 'takes_list');
+    const takesSearch = operations.find(o => o.name === 'takes_search');
+    const takesScorecard = operations.find(o => o.name === 'takes_scorecard');
+    const takesCalibration = operations.find(o => o.name === 'takes_calibration');
+    expect(takesList).toBeDefined();
+    expect(takesSearch).toBeDefined();
+    expect(takesScorecard).toBeDefined();
+    expect(takesCalibration).toBeDefined();
+
+    const ctx = {
+      engine,
+      config: { engine: 'pglite' as const },
+      logger: { info: () => {}, warn: () => {}, error: () => {} },
+      dryRun: false,
+      remote: true,
+      sourceId: 'src-b',
+    };
+
+    const listed = await takesList!.handler(ctx as any, { page_slug: 'people/alice' }) as Array<{ page_id: number }>;
+    expect(listed).toHaveLength(1);
+    expect(listed[0].page_id).toBe(srcBAliceId);
+
+    const searched = await takesSearch!.handler(ctx as any, { query: 'Source B Alice' }) as Array<{ claim: string }>;
+    expect(searched.length).toBeGreaterThan(0);
+    expect(searched.every(row => row.claim.includes('Source B'))).toBe(true);
+
+    const federatedCtx = {
+      ...ctx,
+      sourceId: 'default',
+      auth: {
+        token: 'test',
+        clientId: 'test',
+        scopes: ['read'],
+        sourceId: 'default',
+        allowedSources: ['default', 'src-b'],
+      },
+    };
+    const card = await takesScorecard!.handler(federatedCtx as any, {}) as { total_bets: number };
+    expect(card.total_bets).toBe(2);
+
+    const buckets = await takesCalibration!.handler(ctx as any, {}) as Array<{ n: number }>;
+    expect(buckets.reduce((sum, bucket) => sum + bucket.n, 0)).toBe(1);
+  });
 });

exec
/bin/bash -lc 'git diff -- src/core/engine.ts src/core/operations.ts src/core/pglite-engine.ts src/core/postgres-engine.ts' in /srv/dev/repos/gbrain
 succeeded in 0ms:
diff --git a/src/core/engine.ts b/src/core/engine.ts
index 101db14..01e6f0a 100644
--- a/src/core/engine.ts
+++ b/src/core/engine.ts
@@ -186,6 +186,9 @@ export interface Take {
 export interface TakesListOpts {
   page_id?: number;
   page_slug?: string;       // resolved via JOIN
+  /** Source scope for multi-source brains. `sourceIds` wins over `sourceId`. */
+  sourceId?: string;
+  sourceIds?: string[];
   holder?: string;
   kind?: TakeKind;
   active?: boolean;         // default true (only active rows)
@@ -266,6 +269,9 @@ export interface TakesScorecardOpts {
   domainPrefix?: string; // e.g. 'companies/' to scope the scorecard
   since?: string;        // ISO date 'YYYY-MM-DD'
   until?: string;        // ISO date 'YYYY-MM-DD'
+  /** Source scope for multi-source brains. `sourceIds` wins over `sourceId`. */
+  sourceId?: string;
+  sourceIds?: string[];
 }
 
 /** v0.30.0: calibration curve bucket. */
@@ -285,6 +291,8 @@ export interface CalibrationBucket {
 export interface CalibrationCurveOpts {
   holder?: string;
   bucketSize?: number; // default 0.1
+  sourceId?: string;
+  sourceIds?: string[];
 }
 
 /** Synthesis evidence row input (provenance from think synthesis pages). */
diff --git a/src/core/operations.ts b/src/core/operations.ts
index 2d763ef..54050a5 100644
--- a/src/core/operations.ts
+++ b/src/core/operations.ts
@@ -1285,6 +1285,7 @@ const takes_list: Operation = {
       sortBy: p.sort_by as never,
       limit: p.limit as number | undefined,
       offset: p.offset as number | undefined,
+      ...sourceScopeOpts(ctx),
       // Per-token allow-list — server-side filter for MCP-bound calls.
       // Local CLI callers leave takesHoldersAllowList unset and see all holders.
       takesHoldersAllowList: ctx.takesHoldersAllowList,
@@ -1304,6 +1305,7 @@ const takes_search: Operation = {
   handler: async (ctx, p) => {
     return ctx.engine.searchTakes(p.query as string, {
       limit: p.limit as number | undefined,
+      ...sourceScopeOpts(ctx),
       takesHoldersAllowList: ctx.takesHoldersAllowList,
     });
   },
@@ -1335,6 +1337,7 @@ const takes_scorecard: Operation = {
         domainPrefix: p.domain_prefix as string | undefined,
         since: p.since as string | undefined,
         until: p.until as string | undefined,
+        ...sourceScopeOpts(ctx),
       },
       ctx.takesHoldersAllowList,
     );
@@ -1359,6 +1362,7 @@ const takes_calibration: Operation = {
       {
         holder: p.holder as string | undefined,
         bucketSize: p.bucket_size as number | undefined,
+        ...sourceScopeOpts(ctx),
       },
       ctx.takesHoldersAllowList,
     );
@@ -1396,6 +1400,7 @@ const think: Operation = {
       model: p.model ? String(p.model) : undefined,
       since: p.since ? String(p.since) : undefined,
       until: p.until ? String(p.until) : undefined,
+      ...sourceScopeOpts(ctx),
       takesHoldersAllowList: ctx.takesHoldersAllowList,
     });
 
diff --git a/src/core/pglite-engine.ts b/src/core/pglite-engine.ts
index 7299ba9..7ae849b 100644
--- a/src/core/pglite-engine.ts
+++ b/src/core/pglite-engine.ts
@@ -2712,6 +2712,15 @@ export class PGLiteEngine implements BrainEngine {
     const offset = Math.max(0, Math.floor(opts.offset ?? 0));
     const active = opts.active ?? true;
     const sortBy = opts.sortBy ?? 'created_at';
+    const sourceParams: unknown[] = [];
+    const sourceClauses: string[] = [];
+    if (opts.sourceIds !== undefined) {
+      sourceParams.push(opts.sourceIds);
+      sourceClauses.push(`AND p.source_id = ANY($${10 + sourceParams.length}::text[])`);
+    } else if (opts.sourceId && opts.sourceId !== '__all__') {
+      sourceParams.push(opts.sourceId);
+      sourceClauses.push(`AND p.source_id = $${10 + sourceParams.length}`);
+    }
     const { rows } = await this.db.query(
       `SELECT t.*, p.slug AS page_slug
        FROM takes t
@@ -2728,6 +2737,7 @@ export class PGLiteEngine implements BrainEngine {
            OR ($6::boolean = false AND t.resolved_at IS NULL)
          )
          AND ($7::text[] IS NULL OR t.holder = ANY($7::text[]))
+         ${sourceClauses.join(' ')}
        ORDER BY
          CASE WHEN $8 = 'weight'      THEN t.weight     END DESC NULLS LAST,
          CASE WHEN $8 = 'since_date'  THEN t.since_date END DESC NULLS LAST,
@@ -2744,6 +2754,7 @@ export class PGLiteEngine implements BrainEngine {
         sortBy,
         limit,
         offset,
+        ...sourceParams,
       ]
     );
     return rows.map((r) => takeRowToTake(r as Record<string, unknown>));
@@ -2751,9 +2762,18 @@ export class PGLiteEngine implements BrainEngine {
 
   async searchTakes(
     query: string,
-    opts: { limit?: number; takesHoldersAllowList?: string[] } = {},
+    opts: SearchOpts & { takesHoldersAllowList?: string[] } = {},
   ): Promise<TakeHit[]> {
     const limit = clampSearchLimit(opts.limit, 30, 100);
+    const sourceParams: unknown[] = [];
+    const sourceClauses: string[] = [];
+    if (opts.sourceIds !== undefined) {
+      sourceParams.push(opts.sourceIds);
+      sourceClauses.push(`AND p.source_id = ANY($${3 + sourceParams.length}::text[])`);
+    } else if (opts.sourceId && opts.sourceId !== '__all__') {
+      sourceParams.push(opts.sourceId);
+      sourceClauses.push(`AND p.source_id = $${3 + sourceParams.length}`);
+    }
     const { rows } = await this.db.query(
       `SELECT t.id AS take_id, t.page_id, p.slug AS page_slug, t.row_num,
               t.claim, t.kind, t.holder, t.weight,
@@ -2763,19 +2783,29 @@ export class PGLiteEngine implements BrainEngine {
        WHERE t.active
          AND t.claim % $1
          AND ($2::text[] IS NULL OR t.holder = ANY($2::text[]))
+         ${sourceClauses.join(' ')}
        ORDER BY score DESC, t.weight DESC
        LIMIT $3`,
-      [query, opts.takesHoldersAllowList ?? null, limit]
+      [query, opts.takesHoldersAllowList ?? null, limit, ...sourceParams]
     );
     return rows as unknown as TakeHit[];
   }
 
   async searchTakesVector(
     embedding: Float32Array,
-    opts: { limit?: number; takesHoldersAllowList?: string[] } = {},
+    opts: SearchOpts & { takesHoldersAllowList?: string[] } = {},
   ): Promise<TakeHit[]> {
     const limit = clampSearchLimit(opts.limit, 30, 100);
     const vec = `[${Array.from(embedding).join(',')}]`;
+    const sourceParams: unknown[] = [];
+    const sourceClauses: string[] = [];
+    if (opts.sourceIds !== undefined) {
+      sourceParams.push(opts.sourceIds);
+      sourceClauses.push(`AND p.source_id = ANY($${3 + sourceParams.length}::text[])`);
+    } else if (opts.sourceId && opts.sourceId !== '__all__') {
+      sourceParams.push(opts.sourceId);
+      sourceClauses.push(`AND p.source_id = $${3 + sourceParams.length}`);
+    }
     const { rows } = await this.db.query(
       `SELECT t.id AS take_id, t.page_id, p.slug AS page_slug, t.row_num,
               t.claim, t.kind, t.holder, t.weight,
@@ -2785,9 +2815,10 @@ export class PGLiteEngine implements BrainEngine {
        WHERE t.active
          AND t.embedding IS NOT NULL
          AND ($2::text[] IS NULL OR t.holder = ANY($2::text[]))
+         ${sourceClauses.join(' ')}
        ORDER BY t.embedding <=> $1::vector
        LIMIT $3`,
-      [vec, opts.takesHoldersAllowList ?? null, limit]
+      [vec, opts.takesHoldersAllowList ?? null, limit, ...sourceParams]
     );
     return rows as unknown as TakeHit[];
   }
@@ -2955,6 +2986,13 @@ export class PGLiteEngine implements BrainEngine {
       params.push(opts.domainPrefix + '%');
       clauses.push(`AND EXISTS (SELECT 1 FROM pages p WHERE p.id = takes.page_id AND p.slug LIKE $${params.length})`);
     }
+    if (opts.sourceIds !== undefined) {
+      params.push(opts.sourceIds);
+      clauses.push(`AND EXISTS (SELECT 1 FROM pages p WHERE p.id = takes.page_id AND p.source_id = ANY($${params.length}::text[]))`);
+    } else if (opts.sourceId && opts.sourceId !== '__all__') {
+      params.push(opts.sourceId);
+      clauses.push(`AND EXISTS (SELECT 1 FROM pages p WHERE p.id = takes.page_id AND p.source_id = $${params.length})`);
+    }
     if (opts.since !== undefined) { params.push(opts.since); clauses.push(`AND since_date >= $${params.length}`); }
     if (opts.until !== undefined) { params.push(opts.until); clauses.push(`AND since_date <= $${params.length}`); }
     if (allowList !== undefined) { params.push(allowList); clauses.push(`AND holder = ANY($${params.length}::text[])`); }
@@ -2988,6 +3026,13 @@ export class PGLiteEngine implements BrainEngine {
     const params: unknown[] = [bucketSize, maxIdx];
     const clauses: string[] = [];
     if (opts.holder !== undefined) { params.push(opts.holder); clauses.push(`AND holder = $${params.length}`); }
+    if (opts.sourceIds !== undefined) {
+      params.push(opts.sourceIds);
+      clauses.push(`AND EXISTS (SELECT 1 FROM pages p WHERE p.id = takes.page_id AND p.source_id = ANY($${params.length}::text[]))`);
+    } else if (opts.sourceId && opts.sourceId !== '__all__') {
+      params.push(opts.sourceId);
+      clauses.push(`AND EXISTS (SELECT 1 FROM pages p WHERE p.id = takes.page_id AND p.source_id = $${params.length})`);
+    }
     if (allowList !== undefined) { params.push(allowList); clauses.push(`AND holder = ANY($${params.length}::text[])`); }
     const where = clauses.join(' ');
     // NUMERIC casts for exact decimal arithmetic — keeps PGLite + Postgres
diff --git a/src/core/postgres-engine.ts b/src/core/postgres-engine.ts
index cdc12c2..6ae8c81 100644
--- a/src/core/postgres-engine.ts
+++ b/src/core/postgres-engine.ts
@@ -2759,6 +2759,11 @@ export class PostgresEngine implements BrainEngine {
     const limit = clampSearchLimit(opts.limit, 100, 500);
     const offset = Math.max(0, Math.floor(opts.offset ?? 0));
     const active = opts.active ?? true;
+    const sourceClause = opts.sourceIds !== undefined
+      ? sql`AND p.source_id = ANY(${opts.sourceIds}::text[])`
+      : opts.sourceId && opts.sourceId !== '__all__'
+        ? sql`AND p.source_id = ${opts.sourceId}`
+        : sql``;
     const rows = await sql`
       SELECT t.*, p.slug AS page_slug
       FROM takes t
@@ -2778,6 +2783,7 @@ export class PostgresEngine implements BrainEngine {
           ${opts.takesHoldersAllowList ?? null}::text[] IS NULL
           OR t.holder = ANY(${opts.takesHoldersAllowList ?? null}::text[])
         )
+        ${sourceClause}
       ORDER BY
         CASE WHEN ${opts.sortBy ?? 'created_at'} = 'weight'      THEN t.weight     END DESC NULLS LAST,
         CASE WHEN ${opts.sortBy ?? 'created_at'} = 'since_date'  THEN t.since_date END DESC NULLS LAST,
@@ -2790,6 +2796,11 @@ export class PostgresEngine implements BrainEngine {
   async searchTakes(query: string, opts: SearchOpts & { takesHoldersAllowList?: string[] } = {}): Promise<TakeHit[]> {
     const sql = this.sql;
     const limit = clampSearchLimit(opts.limit, 30, 100);
+    const sourceClause = opts.sourceIds !== undefined
+      ? sql`AND p.source_id = ANY(${opts.sourceIds}::text[])`
+      : opts.sourceId && opts.sourceId !== '__all__'
+        ? sql`AND p.source_id = ${opts.sourceId}`
+        : sql``;
     const rows = await sql`
       SELECT t.id AS take_id, t.page_id, p.slug AS page_slug, t.row_num,
              t.claim, t.kind, t.holder, t.weight,
@@ -2802,6 +2813,7 @@ export class PostgresEngine implements BrainEngine {
           ${opts.takesHoldersAllowList ?? null}::text[] IS NULL
           OR t.holder = ANY(${opts.takesHoldersAllowList ?? null}::text[])
         )
+        ${sourceClause}
       ORDER BY score DESC, t.weight DESC
       LIMIT ${limit}
     `;
@@ -2815,6 +2827,11 @@ export class PostgresEngine implements BrainEngine {
     const sql = this.sql;
     const limit = clampSearchLimit(opts.limit, 30, 100);
     const vec = `[${Array.from(embedding).join(',')}]`;
+    const sourceClause = opts.sourceIds !== undefined
+      ? sql`AND p.source_id = ANY(${opts.sourceIds}::text[])`
+      : opts.sourceId && opts.sourceId !== '__all__'
+        ? sql`AND p.source_id = ${opts.sourceId}`
+        : sql``;
     const rows = await sql`
       SELECT t.id AS take_id, t.page_id, p.slug AS page_slug, t.row_num,
              t.claim, t.kind, t.holder, t.weight,
@@ -2827,6 +2844,7 @@ export class PostgresEngine implements BrainEngine {
           ${opts.takesHoldersAllowList ?? null}::text[] IS NULL
           OR t.holder = ANY(${opts.takesHoldersAllowList ?? null}::text[])
         )
+        ${sourceClause}
       ORDER BY t.embedding <=> ${vec}::vector
       LIMIT ${limit}
     `;
@@ -2963,6 +2981,11 @@ export class PostgresEngine implements BrainEngine {
     const domainClause = opts.domainPrefix
       ? sql`AND EXISTS (SELECT 1 FROM pages p WHERE p.id = takes.page_id AND p.slug LIKE ${opts.domainPrefix + '%'})`
       : sql``;
+    const sourceClause = opts.sourceIds !== undefined
+      ? sql`AND EXISTS (SELECT 1 FROM pages p WHERE p.id = takes.page_id AND p.source_id = ANY(${opts.sourceIds}::text[]))`
+      : opts.sourceId && opts.sourceId !== '__all__'
+        ? sql`AND EXISTS (SELECT 1 FROM pages p WHERE p.id = takes.page_id AND p.source_id = ${opts.sourceId})`
+        : sql``;
     const sinceClause = opts.since ? sql`AND since_date >= ${opts.since}` : sql``;
     const untilClause = opts.until ? sql`AND since_date <= ${opts.until}` : sql``;
     const rows = await sql`
@@ -2978,7 +3001,7 @@ export class PostgresEngine implements BrainEngine {
           END
         )::float                                                               AS brier
       FROM takes
-      WHERE 1=1 ${holderClause} ${domainClause} ${sinceClause} ${untilClause} ${allowed}
+      WHERE 1=1 ${holderClause} ${domainClause} ${sourceClause} ${sinceClause} ${untilClause} ${allowed}
     `;
     const r = rows[0] as { total_bets: number; resolved: number; correct: number; incorrect: number; partial: number; brier: number | null };
     return finalizeScorecard(r);
@@ -3000,6 +3023,11 @@ export class PostgresEngine implements BrainEngine {
     const maxIdx = Math.floor(1 / bucketSize) - 1;
     const allowed = allowList ? sql`AND holder = ANY(${allowList}::text[])` : sql``;
     const holderClause = opts.holder ? sql`AND holder = ${opts.holder}` : sql``;
+    const sourceClause = opts.sourceIds !== undefined
+      ? sql`AND EXISTS (SELECT 1 FROM pages p WHERE p.id = takes.page_id AND p.source_id = ANY(${opts.sourceIds}::text[]))`
+      : opts.sourceId && opts.sourceId !== '__all__'
+        ? sql`AND EXISTS (SELECT 1 FROM pages p WHERE p.id = takes.page_id AND p.source_id = ${opts.sourceId})`
+        : sql``;
     // Bucketing uses NUMERIC for exact decimal arithmetic. Going through
     // FLOAT introduces IEEE 754 rounding (e.g. 0.7/0.1 = 6.9999..., FLOOR=6
     // instead of the expected 7), which makes Postgres and PGLite diverge
@@ -3013,7 +3041,7 @@ export class PostgresEngine implements BrainEngine {
           (resolved_quality = 'correct')::int AS hit
         FROM takes
         WHERE resolved_quality IN ('correct','incorrect')
-          ${holderClause} ${allowed}
+          ${holderClause} ${sourceClause} ${allowed}
       )
       SELECT
         (bucket_idx::numeric * ${bucketSize}::numeric)::float       AS bucket_lo,

exec
/bin/bash -lc "sed -n '1,220p' .auto/orchestrator/velocity-steward-20260602T132815Z/velocity-prompt.md" in /srv/dev/repos/gbrain
 succeeded in 0ms:
Hermes velocity steward: the last four-hour grade for this repo is C (activity exists, but no landed commit closed the loop in this window). Pick the highest-priority next development step already implied by the repo docs, Kanban board, gbrain/project page, or current dirty state. Implement one narrow slice, run focused validation, and commit only verified repo changes. Do not merely list issues or write a status report. The required deliverable is either a verified commit/PR-ready patch or a blocker artifact that proves credentials, external access, or a product decision is required. If the repo is dirty, first inspect git status and recent commits. Treat existing uncommitted changes as user or other-worker work. Do not revert, overwrite, clean, or stash them unless the change is clearly yours from this run. Either adopt the dirty state only when it is clearly the highest-priority active work and continue it to a verified commit, or write the blocker artifact explaining why it cannot be safely owned. Do not ask the human unless the blocker is credentials, missing external access, or a product decision. Attention context at 2026-06-02T13:28:15.872548-04:00: Uncommitted work remains: M TODOS.md; M src/core/engine.ts; M src/core/operations.ts; M src/core/pglite-engine.ts; plus 5 more.
exec
/bin/bash -lc 'xxd -g 1 .gbrain-source' in /srv/dev/repos/gbrain
 succeeded in 0ms:
00000000: 67 62 72 61 69 6e 0a                             gbrain.

codex
This dirty state maps directly to the checked TODO: source-scoping the `takes_*` read path. It is a high-priority source-isolation fix and narrow enough to adopt, so I’ll validate it as the active slice and repair only issues needed to make it shippable.
  ✓ Inspect dirty state and repo guidance to identify a safe narrow slice
  → Implement only the owned slice without overwriting unrelated work
  • Run focused validation for the slice
  • Commit verified changes or create a blocker artifact
exec
/bin/bash -lc 'rg -n "function sourceScopeOpts|const sourceScopeOpts|sourceScopeOpts" src/core/operations.ts' in /srv/dev/repos/gbrain
 succeeded in 0ms:
408:export function sourceScopeOpts(ctx: OperationContext): { sourceId?: string; sourceIds?: string[] } {
1010:    const scope = sourceScopeOpts(ctx);
1051:      ...sourceScopeOpts(ctx),
1170:        ...sourceScopeOpts(ctx),
1226:      ...sourceScopeOpts(ctx),
1288:      ...sourceScopeOpts(ctx),
1308:      ...sourceScopeOpts(ctx),
1340:        ...sourceScopeOpts(ctx),
1365:        ...sourceScopeOpts(ctx),
1403:      ...sourceScopeOpts(ctx),
1594:    const scope = sourceScopeOpts(ctx);
2379:      ...sourceScopeOpts(ctx),

exec
/bin/bash -lc "rg -n \"searchTakes\\(|searchTakesVector\\(|listTakes\\(|getScorecard\\(|getCalibrationCurve\\(\" src/core/engine.ts src/core/pglite-engine.ts src/core/postgres-engine.ts src/core/think test/e2e/source-isolation-pglite.test.ts" in /srv/dev/repos/gbrain
 succeeded in 0ms:
test/e2e/source-isolation-pglite.test.ts:304:    const takes = await engine.listTakes({ page_slug: 'people/alice', sourceId: 'src-b' });
test/e2e/source-isolation-pglite.test.ts:311:    const defaultOnly = await engine.searchTakes('Source B Alice', { sourceIds: ['default'] });
test/e2e/source-isolation-pglite.test.ts:314:    const srcBOnly = await engine.searchTakes('Source B Alice', { sourceIds: ['src-b'] });
test/e2e/source-isolation-pglite.test.ts:323:    const defaultCard = await engine.getScorecard({ sourceId: 'default' }, undefined);
test/e2e/source-isolation-pglite.test.ts:328:    const srcBCard = await engine.getScorecard({ sourceId: 'src-b' }, undefined);
test/e2e/source-isolation-pglite.test.ts:333:    const defaultBuckets = await engine.getCalibrationCurve({ sourceId: 'default' }, undefined);
test/e2e/source-isolation-pglite.test.ts:335:    const srcBBuckets = await engine.getCalibrationCurve({ sourceId: 'src-b' }, undefined);
src/core/postgres-engine.ts:2757:  async listTakes(opts: TakesListOpts = {}): Promise<Take[]> {
src/core/postgres-engine.ts:2796:  async searchTakes(query: string, opts: SearchOpts & { takesHoldersAllowList?: string[] } = {}): Promise<TakeHit[]> {
src/core/postgres-engine.ts:2823:  async searchTakesVector(
src/core/postgres-engine.ts:2977:  async getScorecard(opts: TakesScorecardOpts, allowList: string[] | undefined): Promise<TakesScorecard> {
src/core/postgres-engine.ts:3020:  async getCalibrationCurve(opts: CalibrationCurveOpts, allowList: string[] | undefined): Promise<CalibrationBucket[]> {
src/core/pglite-engine.ts:2710:  async listTakes(opts: TakesListOpts = {}): Promise<Take[]> {
src/core/pglite-engine.ts:2763:  async searchTakes(
src/core/pglite-engine.ts:2794:  async searchTakesVector(
src/core/pglite-engine.ts:2979:  async getScorecard(opts: TakesScorecardOpts, allowList: string[] | undefined): Promise<TakesScorecard> {
src/core/pglite-engine.ts:3023:  async getCalibrationCurve(opts: CalibrationCurveOpts, allowList: string[] | undefined): Promise<CalibrationBucket[]> {
src/core/engine.ts:805:  listTakes(opts?: TakesListOpts): Promise<Take[]>;
src/core/engine.ts:812:  searchTakes(query: string, opts?: SearchOpts & { takesHoldersAllowList?: string[] }): Promise<TakeHit[]>;
src/core/engine.ts:818:  searchTakesVector(
src/core/engine.ts:883:  getScorecard(opts: TakesScorecardOpts, allowList: string[] | undefined): Promise<TakesScorecard>;
src/core/engine.ts:891:  getCalibrationCurve(opts: CalibrationCurveOpts, allowList: string[] | undefined): Promise<CalibrationBucket[]>;
src/core/think/gather.ts:124:  const takesKwPromise = engine.searchTakes(opts.question, {
src/core/think/gather.ts:136:    ? engine.searchTakesVector(opts.questionEmbedding, {

exec
/bin/bash -lc "sed -n '1,220p' src/core/operations.ts" in /srv/dev/repos/gbrain
 succeeded in 0ms:
/**
 * Contract-first operation definitions. Single source of truth for CLI, MCP, and tools-json.
 * Each operation defines its schema, handler, and optional CLI hints.
 */

import { lstatSync, realpathSync } from 'fs';
import { resolve, relative, sep } from 'path';
import type { BrainEngine } from './engine.ts';
import { clampSearchLimit } from './engine.ts';
import type { GBrainConfig } from './config.ts';
import type { PageType } from './types.ts';
import { importFromContent } from './import-file.ts';
import { hybridSearch, hybridSearchCached } from './search/hybrid.ts';
import { expandQuery } from './search/expansion.ts';
import { dedupResults } from './search/dedup.ts';
import { captureEvalCandidate, isEvalCaptureEnabled, isEvalScrubEnabled } from './eval-capture.ts';
import type { HybridSearchMeta } from './types.ts';
import { extractPageLinks, isAutoLinkEnabled, isAutoTimelineEnabled, parseTimelineEntries, makeResolver, type UnresolvedFrontmatterRef } from './link-extraction.ts';
import { isFactsBackstopEligible } from './facts/eligibility.ts';
import { stripTakesFence } from './takes-fence.ts';
import { stripFactsFence } from './facts-fence.ts';
import { CJK_SLUG_CHARS } from './cjk.ts';
import * as db from './db.ts';
import { VERSION } from '../version.ts';
import {
  GET_RECENT_SALIENCE_DESCRIPTION,
  FIND_ANOMALIES_DESCRIPTION,
  FIND_EXPERTS_DESCRIPTION,
  GET_RECENT_TRANSCRIPTS_DESCRIPTION,
  LIST_PAGES_DESCRIPTION,
  QUERY_DESCRIPTION,
  SEARCH_DESCRIPTION,
  FIND_CONTRADICTIONS_DESCRIPTION,
  CODE_CALLERS_DESCRIPTION,
  CODE_CALLEES_DESCRIPTION,
  CODE_DEF_DESCRIPTION,
  CODE_REFS_DESCRIPTION,
} from './operations-descriptions.ts';

// --- Types ---

/**
 * v0.31 (eD6 / eE7): ErrorCode is now an OPEN union via the
 * `(string & {})` autocomplete-friendly hack. Downstream consumers (e.g.
 * gbrain-evals) get autocomplete on the named codes AND remain TS-forward-
 * compatible when gbrain adds new codes in future releases. This shape is
 * the standard Anthropic-API/OpenAI-API pattern.
 *
 * v0.31 added: 'rate_limited', 'extraction_failed', 'fact_not_found'.
 */
export type ErrorCode =
  | 'page_not_found'
  | 'invalid_params'
  | 'embedding_failed'
  | 'storage_error'
  | 'bucket_not_found'
  | 'database_error'
  | 'permission_denied'
  | 'unknown_transport' // v0.28.1: whoami fail-closed for ambiguous transport
  | 'rate_limited'      // v0.31: gateway rate-limit upstream
  | 'extraction_failed' // v0.31: facts extractor failed (refusal, parse, abort)
  | 'fact_not_found'    // v0.31: forget_fact / recall on unknown id
  // eslint-disable-next-line @typescript-eslint/ban-types
  | (string & {});      // OPEN union for forward-compat (eE7 / D13)

export class OperationError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public suggestion?: string,
    public docs?: string,
  ) {
    super(message);
    this.name = 'OperationError';
  }

  toJSON() {
    return {
      error: this.code,
      message: this.message,
      suggestion: this.suggestion,
      docs: this.docs,
    };
  }
}

// --- Upload validators (Fix 1 / B5 / H5 / M4) ---

/**
 * Validate an upload path. Two modes:
 *   - strict (remote=true): confines the resolved path to `root` and rejects symlinks.
 *     Used when the caller is untrusted (MCP over stdio/HTTP, agent-facing).
 *   - loose (remote=false): only verifies the file exists and is not a symlink whose
 *     target escapes the filesystem (no path traversal protection). Used for local CLI
 *     where the user owns the filesystem.
 *
 * Either way: symlinks in the final component are always rejected (prevents
 * transparent redirection to a different file than the user typed).
 *
 * @param filePath caller-supplied path
 * @param root confinement root (only used when strict=true)
 * @param strict true → enforce cwd confinement (B5 + H1). false → allow any accessible path.
 * @throws OperationError(invalid_params) on symlink escape, traversal, or missing file
 */
export function validateUploadPath(filePath: string, root: string, strict = true): string {
  let real: string;
  try {
    real = realpathSync(resolve(filePath));
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes('ENOENT')) {
      throw new OperationError('invalid_params', `File not found: ${filePath}`);
    }
    throw new OperationError('invalid_params', `Cannot resolve path: ${filePath}`);
  }
  // Always reject final-component symlinks (basic safety for both modes).
  try {
    if (lstatSync(resolve(filePath)).isSymbolicLink()) {
      throw new OperationError('invalid_params', `Symlinks are not allowed for upload: ${filePath}`);
    }
  } catch (e) {
    if (e instanceof OperationError) throw e;
    // lstat race with unlink — pass if realpath already succeeded.
  }

  if (!strict) return real;

  // Strict mode: confine to root via realpath + path.relative (catches parent-dir symlinks per B5).
  let realRoot: string;
  try {
    realRoot = realpathSync(root);
  } catch {
    throw new OperationError('invalid_params', `Confinement root not accessible: ${root}`);
  }
  const rel = relative(realRoot, real);
  if (rel === '' || rel.startsWith('..') || rel.startsWith(`..${sep}`) || resolve(realRoot, rel) !== real) {
    throw new OperationError('invalid_params', `Upload path must be within the working directory: ${filePath}`);
  }
  return real;
}

/**
 * Allowlist validator for page slugs. Rejects URL-encoded traversal, backslashes,
 * control chars, RTL overrides, Unicode lookalikes — anything outside the allowlist.
 * Format: lowercase alphanumeric + hyphen segments separated by single forward slashes.
 */
export function validatePageSlug(slug: string): void {
  if (typeof slug !== 'string' || slug.length === 0) {
    throw new OperationError('invalid_params', 'page_slug must be a non-empty string');
  }
  if (slug.length > 255) {
    throw new OperationError('invalid_params', 'page_slug exceeds 255 characters');
  }
  // v0.32.7: CJK ranges (Han / Hiragana / Katakana / Hangul Syllables) allowed
  // in segments. ASCII shape rules (lead char, hyphen continuation) preserved.
  const PAGE_SLUG_SEG = `[a-z0-9${CJK_SLUG_CHARS}][a-z0-9${CJK_SLUG_CHARS}\\-]*`;
  if (!new RegExp(`^${PAGE_SLUG_SEG}(\\/${PAGE_SLUG_SEG})*$`, 'i').test(slug)) {
    throw new OperationError('invalid_params', `Invalid page_slug: ${slug} (allowed: alphanumeric, CJK, hyphens, forward-slash separated segments)`);
  }
}

/**
 * Match a slug against a list of allow-list prefix globs.
 *
 * Glob form: `<prefix>/*` matches any slug starting with `<prefix>/` and
 * having at least one more segment (single or multi). Bare `<prefix>` (no
 * trailing `/*`) matches that exact slug only. The `*` is intentionally
 * permissive — depth is unbounded, so `wiki/originals/*` matches both
 * `wiki/originals/idea-x` and `wiki/originals/ideas/2026-04-25-idea-y`.
 *
 * Used by the v0.23 dream-cycle trusted-workspace path. Order doesn't
 * matter; the first match wins (returns true on any match).
 */
export function matchesSlugAllowList(slug: string, prefixes: readonly string[]): boolean {
  for (const p of prefixes) {
    if (p.endsWith('/*')) {
      const base = p.slice(0, -2);
      if (slug === base) continue;
      if (slug.startsWith(base + '/')) return true;
    } else if (p === slug) {
      return true;
    }
  }
  return false;
}

/**
 * Allowlist validator for uploaded file basenames. Rejects control chars, backslashes,
 * RTL overrides (\u202E), leading dot (hidden files) and leading dash (CLI flag confusion).
 * Allows extension dots and underscores. Max 255 chars.
 */
export function validateFilename(name: string): void {
  if (typeof name !== 'string' || name.length === 0) {
    throw new OperationError('invalid_params', 'Filename must be a non-empty string');
  }
  if (name.length > 255) {
    throw new OperationError('invalid_params', 'Filename exceeds 255 characters');
  }
  // v0.32.7: CJK ranges (Han / Hiragana / Katakana / Hangul) allowed in filenames.
  // Leading-dot / leading-dash rejection preserved.
  const FILENAME_RE = new RegExp(`^[a-zA-Z0-9${CJK_SLUG_CHARS}][a-zA-Z0-9${CJK_SLUG_CHARS}._\\-]*$`);
  if (!FILENAME_RE.test(name)) {
    throw new OperationError('invalid_params', `Invalid filename: ${name} (allowed: alphanumeric, CJK, dot, underscore, hyphen — no leading dot/dash, no control chars or backslash)`);
  }
}

export interface ParamDef {
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  required?: boolean;
  description?: string;
  default?: unknown;
  enum?: string[];
  items?: ParamDef;
}

export interface Logger {
  info(msg: string): void;
  warn(msg: string): void;
  error(msg: string): void;
}

exec
/bin/bash -lc "sed -n '160,310p' src/core/engine.ts" in /srv/dev/repos/gbrain
 succeeded in 0ms:
  kind: TakeKind;
  holder: string;
  weight: number;
  since_date: string | null;
  until_date: string | null;
  source: string | null;
  superseded_by: number | null;
  active: boolean;
  resolved_at: string | null;
  resolved_outcome: boolean | null;
  /**
   * v0.30.0: 3-state outcome label. Sits alongside `resolved_outcome` for
   * back-compat. New writes populate both; legacy v0.28-resolved rows have
   * `resolved_quality` backfilled by migration v40 from the boolean.
   * Null on unresolved rows. Schema CHECK enforces (quality, outcome) consistency:
   * `correct` ↔ `outcome=true`, `incorrect` ↔ `outcome=false`, `partial` ↔ `outcome=NULL`.
   */
  resolved_quality: 'correct' | 'incorrect' | 'partial' | null;
  resolved_value: number | null;
  resolved_unit: string | null;
  resolved_source: string | null;
  resolved_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface TakesListOpts {
  page_id?: number;
  page_slug?: string;       // resolved via JOIN
  /** Source scope for multi-source brains. `sourceIds` wins over `sourceId`. */
  sourceId?: string;
  sourceIds?: string[];
  holder?: string;
  kind?: TakeKind;
  active?: boolean;         // default true (only active rows)
  resolved?: boolean;       // true = only resolved; false = only unresolved; undefined = both
  /** Per-token MCP allow-list. Server applies AND holder = ANY($takesHoldersAllowList) when set. */
  takesHoldersAllowList?: string[];
  sortBy?: 'weight' | 'since_date' | 'created_at';
  limit?: number;
  offset?: number;
}

/** Search result row from searchTakes / searchTakesVector. */
export interface TakeHit {
  take_id: number;
  page_id: number;
  page_slug: string;
  row_num: number;
  claim: string;
  kind: TakeKind;
  holder: string;
  weight: number;
  score: number;            // search rank score (ts_rank for keyword, 1-cos_dist for vector)
}

/** v0.28 stale-takes row (mirrors StaleChunkRow shape). Embedding column intentionally omitted. */
export interface StaleTakeRow {
  take_id: number;
  page_slug: string;
  row_num: number;
  claim: string;
}

/** Resolution metadata for resolveTake. */
export interface TakeResolution {
  /**
   * v0.30.0: primary 3-state input. When set, takes precedence over `outcome`
   * and the engine writes both columns (quality directly; outcome derived:
   * `correct→true`, `incorrect→false`, `partial→null`).
   */
  quality?: 'correct' | 'incorrect' | 'partial';
  /**
   * v0.28 back-compat input. Keep submitting for v0.28 callers; the engine
   * derives quality (`true→correct`, `false→incorrect`). When `quality` is
   * also set, `quality` wins. When neither is set, the engine throws.
   * Mutually-exclusive with `quality === 'partial'` because partial isn't
   * binary.
   */
  outcome?: boolean;
  value?: number;
  unit?: string;       // 'usd' | 'pct' | 'count' | other
  source?: string;
  resolvedBy: string;  // slug or 'garry'
}

/** v0.30.0: scorecard aggregate. */
export interface TakesScorecard {
  total_bets: number;
  resolved: number;
  correct: number;
  incorrect: number;
  partial: number;
  /** Accuracy = correct / (correct + incorrect). NULL when n=0. */
  accuracy: number | null;
  /**
   * Brier score over rows where `resolved_quality IN ('correct','incorrect')`.
   * Maps `correct→1`, `incorrect→0`, computes `mean((weight − outcome)²)`.
   * Lower is better; 0 = perfect; 0.25 = always-50% baseline.
   * Excludes partial — that label hides hedging behavior; `partial_rate`
   * surfaces it as a separate signal. NULL when no correct+incorrect rows.
   */
  brier: number | null;
  /** partial / resolved. NULL when n=0. */
  partial_rate: number | null;
}

export interface TakesScorecardOpts {
  holder?: string;
  domainPrefix?: string; // e.g. 'companies/' to scope the scorecard
  since?: string;        // ISO date 'YYYY-MM-DD'
  until?: string;        // ISO date 'YYYY-MM-DD'
  /** Source scope for multi-source brains. `sourceIds` wins over `sourceId`. */
  sourceId?: string;
  sourceIds?: string[];
}

/** v0.30.0: calibration curve bucket. */
export interface CalibrationBucket {
  /** Lower bound of the weight bucket, inclusive. */
  bucket_lo: number;
  /** Upper bound, exclusive (except for the final bucket which is inclusive of 1.0). */
  bucket_hi: number;
  /** Count of resolved correct+incorrect bets falling in this weight range. */
  n: number;
  /** correct / n. NULL when n=0. */
  observed: number | null;
  /** mean(weight) within the bucket — what was predicted on average. NULL when n=0. */
  predicted: number | null;
}

export interface CalibrationCurveOpts {
  holder?: string;
  bucketSize?: number; // default 0.1
  sourceId?: string;
  sourceIds?: string[];
}

/** Synthesis evidence row input (provenance from think synthesis pages). */
export interface SynthesisEvidenceInput {
  synthesis_page_id: number;
  take_page_id: number;
  take_row_num: number;
  citation_index: number;
}

/** Dream-cycle Haiku verdict on whether a transcript is worth processing. */
export interface DreamVerdict {
  worth_processing: boolean;
  reasons: string[];
  judged_at: string;

codex
The current implementation is already substantial, so the narrow work is now hardening and validation, not expanding scope. I’m checking source-scope semantics and then I’ll run the PGLite regression to see what still fails.
exec
/bin/bash -lc "sed -n '380,430p' src/core/operations.ts" in /srv/dev/repos/gbrain
 succeeded in 0ms:
   * this field; `buildOperationContext` auto-fills 'default' for callers
   * who don't pass an explicit sourceId, so the type contract is
   * satisfied even on single-source brains.
   */
  sourceId: string;
}

/**
 * v0.34.1 (#861, D9 — P0 leak seal): resolve the source-scope filter for a
 * read-side op handler. Returns an opts fragment ready to spread into the
 * engine call.
 *
 * Precedence:
 *  1. `ctx.auth?.allowedSources` (federated read, #876) → emits
 *     `{sourceIds: [...]}`. Federated semantics subsume the scalar case.
 *  2. `ctx.sourceId` (scalar) → emits `{sourceId: '...'}`.
 *  3. Neither set → emits `{}`. Local CLI callers (and tests that don't
 *     populate ctx) keep the pre-v0.34 unscoped behavior.
 *
 * Both fields default to the engine's "no filter" behavior individually,
 * so unset values are safe — the engine sees the same shape it did
 * pre-v0.34. The leak this guards against is an authenticated MCP client
 * whose ctx.sourceId IS set but whose engine call was constructed without
 * threading it (operations.ts:968/1076/1092/935/1469/1471/2241 pre-fix).
 *
 * Helper rather than inline so every read-side handler routes through the
 * same precedence ladder — drift between sites is the bug class.
 */
export function sourceScopeOpts(ctx: OperationContext): { sourceId?: string; sourceIds?: string[] } {
  const allowed = ctx.auth?.allowedSources;
  // Treat an empty `allowedSources: []` as "no federated read scope" — the
  // op-handler defers to scalar `ctx.sourceId` below. An attacker-controlled
  // value of `[]` MUST NOT widen scope to "all sources" by being interpreted
  // as "no filter."
  if (allowed && allowed.length > 0) return { sourceIds: allowed };
  if (ctx.sourceId) return { sourceId: ctx.sourceId };
  return {};
}

export interface Operation {
  name: string;
  description: string;
  params: Record<string, ParamDef>;
  handler: (ctx: OperationContext, params: Record<string, unknown>) => Promise<unknown>;
  mutating?: boolean;
  /**
   * Capability scope required to invoke this op over an authenticated
   * transport. v0.28 added `sources_admin` (manage federated sources) and
   * `users_admin` (reserved). The hierarchy lives in src/core/scope.ts —
   * `admin` implies all, `write` implies `read`, the two `*_admin` scopes
   * are siblings (different axes; neither implies the other).

exec
/bin/bash -lc "sed -n '1,120p' test/e2e/source-isolation-pglite.test.ts" in /srv/dev/repos/gbrain
exec
/bin/bash -lc "sed -n '780,825p' src/core/engine.ts" in /srv/dev/repos/gbrain
 succeeded in 0ms:

  // Files (v0.27.1: binary asset metadata + storage_path. Image bytes never
  // enter the DB; storage_path references a path inside the brain repo or an
  // external store).
  upsertFile(spec: FileSpec): Promise<{ id: number; created: boolean }>;
  getFile(sourceId: string, storagePath: string): Promise<FileRow | null>;
  listFilesForPage(pageId: number): Promise<FileRow[]>;

  // ============================================================
  // v0.28: Takes (typed/weighted/attributed claims) + synthesis evidence
  // ============================================================
  /**
   * Bulk insert/upsert takes. Uses `unnest()` (Postgres) or manual `$N`
   * placeholders (PGLite). Idempotency: ON CONFLICT (page_id, row_num) DO UPDATE
   * — re-extract on a changed claim/weight updates the row in place.
   * Returns the number of rows inserted OR updated.
   *
   * Weight outside [0, 1] is clamped server-side and surfaces a stderr
   * warning per call (`TAKES_WEIGHT_CLAMPED`). Invalid `kind` values
   * fail the whole batch via the CHECK constraint — caller is responsible
   * for parser validation upstream.
   */
  addTakesBatch(rows: TakeBatchInput[]): Promise<number>;

  /** List takes filtered by holder/kind/active/etc. Resolves page_slug via JOIN. */
  listTakes(opts?: TakesListOpts): Promise<Take[]>;

  /**
   * Keyword search across active takes. Uses pg_trgm similarity over claim text.
   * Honors `takesHoldersAllowList` via WHERE filter so MCP-bound calls cannot
   * retrieve holders outside the token's allow-list.
   */
  searchTakes(query: string, opts?: SearchOpts & { takesHoldersAllowList?: string[] }): Promise<TakeHit[]>;

  /**
   * Vector search across active takes. Cosine distance against `embedding`.
   * Skipped (returns []) when no embedding column has been populated yet.
   */
  searchTakesVector(
    embedding: Float32Array,
    opts?: SearchOpts & { takesHoldersAllowList?: string[] },
  ): Promise<TakeHit[]>;

  /** Look up embeddings by take id (mirrors getEmbeddingsByChunkIds). */
  getTakeEmbeddings(ids: number[]): Promise<Map<number, Float32Array>>;


 succeeded in 0ms:
/**
 * v0.34.1 (#861 — P0 source-isolation leak seal) E2E regression.
 *
 * The wave's IRON RULE: every read-side op must filter by source_id when
 * the caller supplies it via SearchOpts/PageFilters/TraverseOpts. Pre-fix,
 * authenticated MCP clients scoped to source-A could enumerate source-B
 * pages via search / query / list_pages / traverse_graph / find_experts.
 *
 * Runs against PGLite in-memory so the test exercises both engines' parity
 * surface (the schema-drift E2E covers Postgres independently) without
 * needing a Docker container.
 *
 * Coverage: searchKeyword, searchVector (synthetic embedding), listPages,
 * traverseGraph, traversePaths. find_experts is exercised via the same
 * hybridSearch path the op handler calls.
 */

import { describe, test, expect, beforeAll, afterAll, beforeEach } from 'bun:test';
import { PGLiteEngine } from '../../src/core/pglite-engine.ts';
import { resetPgliteState } from '../helpers/reset-pglite.ts';

let engine: PGLiteEngine;
let defaultAliceId: number;
let srcBAliceId: number;
let srcBBobId: number;

beforeAll(async () => {
  engine = new PGLiteEngine();
  await engine.connect({});
  await engine.initSchema();
});

afterAll(async () => {
  await engine.disconnect();
});

beforeEach(async () => {
  await resetPgliteState(engine);
  // Two sources so we can prove the filter excludes cross-source rows.
  // 'default' source is created by initSchema's seed; we add src-b.
  await engine.executeRaw(
    `INSERT INTO sources (id, name, config) VALUES ('src-b', 'src-b', '{}'::jsonb) ON CONFLICT DO NOTHING`,
  );
  // Seed one person page in each source. Same slug intentionally —
  // proves the composite (source_id, slug) key is honored, not just slug.
  // upsertChunks is needed because searchKeyword scans content_chunks, not
  // pages.compiled_truth directly. Each page gets one chunk that mirrors
  // its compiled_truth so search-by-keyword has something to find.
  const aliceA = await engine.putPage('people/alice', {
    type: 'person',
    title: 'Alice Source-A',
    compiled_truth: 'Alice works on widgets in source A. Important context here.',
    timeline: '',
    frontmatter: {},
  }, { sourceId: 'default' });
  defaultAliceId = aliceA.id;
  await engine.upsertChunks('people/alice', [{
    chunk_index: 0,
    chunk_text: 'Alice works on widgets in source A. Important context here.',
    chunk_source: 'compiled_truth',
    token_count: 12,
  }], { sourceId: 'default' });

  const aliceB = await engine.putPage('people/alice', {
    type: 'person',
    title: 'Alice Source-B',
    compiled_truth: 'Alice works on gadgets in source B. Important context here.',
    timeline: '',
    frontmatter: {},
  }, { sourceId: 'src-b' });
  srcBAliceId = aliceB.id;
  await engine.upsertChunks('people/alice', [{
    chunk_index: 0,
    chunk_text: 'Alice works on gadgets in source B. Important context here.',
    chunk_source: 'compiled_truth',
    token_count: 12,
  }], { sourceId: 'src-b' });

  const bobB = await engine.putPage('people/bob', {
    type: 'person',
    title: 'Bob Source-B Only',
    compiled_truth: 'Bob lives only in source B. Important context here.',
    timeline: '',
    frontmatter: {},
  }, { sourceId: 'src-b' });
  srcBBobId = bobB.id;
  await engine.upsertChunks('people/bob', [{
    chunk_index: 0,
    chunk_text: 'Bob lives only in source B. Important context here.',
    chunk_source: 'compiled_truth',
    token_count: 11,
  }], { sourceId: 'src-b' });

  await engine.addTakesBatch([
    {
      page_id: defaultAliceId,
      row_num: 1,
      claim: 'Default Alice widget bet should stay in source A',
      kind: 'bet',
      holder: 'world',
      weight: 0.8,
    },
    {
      page_id: srcBAliceId,
      row_num: 1,
      claim: 'Source B Alice gadget bet should stay in source B',
      kind: 'bet',
      holder: 'world',
      weight: 0.2,
    },
    {
      page_id: srcBBobId,
      row_num: 1,
      claim: 'Source B Bob gadget hunch should stay in source B',
      kind: 'hunch',
      holder: 'world',
      weight: 0.7,
    },
  ]);
  await engine.resolveTake(defaultAliceId, 1, { quality: 'correct', resolvedBy: 'test' });

exec
/bin/bash -lc "sed -n '260,350p' test/e2e/source-isolation-pglite.test.ts" in /srv/dev/repos/gbrain
 succeeded in 0ms:
        token: 'test',
        clientId: 'test',
        scopes: ['read'],
        sourceId: 'default',
        allowedSources: ['default', 'src-b'], // ... but the array wins
      },
    };
    const result = await searchOp!.handler(ctx as any, { query: 'Important context' });
    const rows = result as Array<{ source_id?: string }>;
    const sources = new Set(rows.map(r => r.source_id));
    expect(sources.has('default')).toBe(true);
    expect(sources.has('src-b')).toBe(true);
  });

  test('#876 federated_read empty array means no federated reads', async () => {
    // sourceScopeOpts treats allowedSources: [] (explicit empty) as "no
    // federated scope" and falls back to scalar sourceId. An empty array
    // MUST NOT widen scope to "all sources" — that's the silent-widen
    // footgun. Verify the precedence ladder is correct.
    const { operations } = await import('../../src/core/operations.ts');
    const searchOp = operations.find(o => o.name === 'search');
    const ctx = {
      engine,
      config: { engine: 'pglite' as const },
      logger: { info: () => {}, warn: () => {}, error: () => {} },
      dryRun: false,
      remote: true,
      sourceId: 'default',
      auth: {
        token: 'test',
        clientId: 'test',
        scopes: ['read'],
        sourceId: 'default',
        allowedSources: [], // explicit empty — must NOT widen scope
      },
    };
    const result = await searchOp!.handler(ctx as any, { query: 'Important context' });
    const rows = result as Array<{ source_id?: string }>;
    for (const r of rows) {
      expect(r.source_id).toBe('default');
    }
  });

  test('takes_list with sourceId scopes same-slug pages', async () => {
    const takes = await engine.listTakes({ page_slug: 'people/alice', sourceId: 'src-b' });
    expect(takes).toHaveLength(1);
    expect(takes[0].page_id).toBe(srcBAliceId);
    expect(takes[0].claim).toContain('source B');
  });

  test('takes_search with sourceIds returns only federated sources', async () => {
    const defaultOnly = await engine.searchTakes('Source B Alice', { sourceIds: ['default'] });
    expect(defaultOnly).toHaveLength(0);

    const srcBOnly = await engine.searchTakes('Source B Alice', { sourceIds: ['src-b'] });
    expect(srcBOnly.length).toBeGreaterThan(0);
    for (const hit of srcBOnly) {
      expect(hit.page_slug === 'people/alice' || hit.page_slug === 'people/bob').toBe(true);
      expect(hit.claim).toContain('Source B');
    }
  });

  test('takes_scorecard and takes_calibration honor source scope', async () => {
    const defaultCard = await engine.getScorecard({ sourceId: 'default' }, undefined);
    expect(defaultCard.total_bets).toBe(1);
    expect(defaultCard.correct).toBe(1);
    expect(defaultCard.incorrect).toBe(0);

    const srcBCard = await engine.getScorecard({ sourceId: 'src-b' }, undefined);
    expect(srcBCard.total_bets).toBe(1);
    expect(srcBCard.correct).toBe(0);
    expect(srcBCard.incorrect).toBe(1);

    const defaultBuckets = await engine.getCalibrationCurve({ sourceId: 'default' }, undefined);
    expect(defaultBuckets.reduce((sum, b) => sum + b.n, 0)).toBe(1);
    const srcBBuckets = await engine.getCalibrationCurve({ sourceId: 'src-b' }, undefined);
    expect(srcBBuckets.reduce((sum, b) => sum + b.n, 0)).toBe(1);
  });

  test('takes MCP handlers thread ctx.sourceId and ctx.auth.allowedSources', async () => {
    const { operations } = await import('../../src/core/operations.ts');
    const takesList = operations.find(o => o.name === 'takes_list');
    const takesSearch = operations.find(o => o.name === 'takes_search');
    const takesScorecard = operations.find(o => o.name === 'takes_scorecard');
    const takesCalibration = operations.find(o => o.name === 'takes_calibration');
    expect(takesList).toBeDefined();
    expect(takesSearch).toBeDefined();
    expect(takesScorecard).toBeDefined();
    expect(takesCalibration).toBeDefined();

    const ctx = {

codex
The scope helper already prefers federated `allowedSources` and falls back to scalar `sourceId`, which is the right trust-boundary behavior for these read ops. I’m running the focused PGLite source-isolation E2E now; if it fails, I’ll patch only the failure.
exec
/bin/bash -lc 'bun test test/e2e/source-isolation-pglite.test.ts' in /srv/dev/repos/gbrain
 succeeded in 6565ms:
  Schema version 1 → 66 (62 migration(s) pending)
  [2] slugify_existing_pages...
  [2] ✓ slugify_existing_pages
  [3] unique_chunk_index...
  [3] ✓ unique_chunk_index
  [4] access_tokens_and_mcp_log...
  [4] ✓ access_tokens_and_mcp_log
  [5] minion_jobs_table...
  [5] ✓ minion_jobs_table
  [6] agent_orchestration_primitives...
  [6] ✓ agent_orchestration_primitives
  [7] agent_parity_layer...
  [7] ✓ agent_parity_layer
  [8] multi_type_links_constraint...
  [8] ✓ multi_type_links_constraint
  [9] timeline_dedup_index...
  [9] ✓ timeline_dedup_index
  [10] drop_timeline_search_trigger...
  [10] ✓ drop_timeline_search_trigger
  [11] links_provenance_columns...
  [11] ✓ links_provenance_columns
  [12] budget_ledger...
  [12] ✓ budget_ledger
  [13] minion_quiet_hours_stagger...
  [13] ✓ minion_quiet_hours_stagger
  [14] pages_updated_at_index...
  [14] ✓ pages_updated_at_index
  [15] minion_jobs_max_stalled_default_5...
  [15] ✓ minion_jobs_max_stalled_default_5
  [16] cycle_locks_table...
  [16] ✓ cycle_locks_table
  [20] sources_table_additive...
  [20] ✓ sources_table_additive
  [21] pages_source_id_composite_unique...
  [21] ✓ pages_source_id_composite_unique
  [22] links_resolution_type...
  [22] ✓ links_resolution_type
  [23] files_source_id_page_id_ledger...
  [23] ✓ files_source_id_page_id_ledger
  [24] rls_backfill_missing_tables...
  [24] ✓ rls_backfill_missing_tables
  [25] pages_page_kind...
  [25] ✓ pages_page_kind
  [26] content_chunks_code_metadata...
  [26] ✓ content_chunks_code_metadata
  [27] cathedral_ii_foundation...
  [27] ✓ cathedral_ii_foundation
  [28] cathedral_ii_chunk_fts_backfill...
  [28] ✓ cathedral_ii_chunk_fts_backfill
  [29] cathedral_ii_code_edges_rls...
  [29] ✓ cathedral_ii_code_edges_rls
  [30] dream_verdicts_table...
  [30] ✓ dream_verdicts_table
  [31] eval_capture_tables...
  [31] ✓ eval_capture_tables
  [32] oauth_infrastructure...
  [32] ✓ oauth_infrastructure
  [33] admin_dashboard_columns_v0_26_3...
  [33] ✓ admin_dashboard_columns_v0_26_3
  [34] destructive_guard_columns...
  [34] ✓ destructive_guard_columns
  [35] auto_rls_event_trigger...
  [35] ✓ auto_rls_event_trigger
  [36] subagent_provider_neutral_persistence_v0_27...
  [36] ✓ subagent_provider_neutral_persistence_v0_27
  [37] takes_and_synthesis_evidence...
  [37] ✓ takes_and_synthesis_evidence
  [38] access_tokens_permissions...
  [38] ✓ access_tokens_permissions
  [39] multimodal_dual_column_v0_27_1...
  [39] ✓ multimodal_dual_column_v0_27_1
  [40] pages_emotional_weight...
  [40] ✓ pages_emotional_weight
  [41] pages_recency_columns...
  [41] ✓ pages_recency_columns
  [42] eval_candidates_recency_capture...
  [42] ✓ eval_candidates_recency_capture
  [43] takes_resolved_quality_and_drift_decisions...
  [43] ✓ takes_resolved_quality_and_drift_decisions
  [44] pages_emotional_weight_recomputed_at...
  [44] ✓ pages_emotional_weight_recomputed_at
  [45] facts_hot_memory_v0_31...
  [45] ✓ facts_hot_memory_v0_31
  [46] mcp_request_log_params_jsonb_normalize...
  [46] ✓ mcp_request_log_params_jsonb_normalize
  [47] facts_notability_alter...
  [47] ✓ facts_notability_alter
  [48] takes_weight_round_to_grid...
  [48] ✓ takes_weight_round_to_grid
  [49] eval_takes_quality_runs...
  [49] ✓ eval_takes_quality_runs
  [50] ingest_log_source_id...
  [50] ✓ ingest_log_source_id
  [51] facts_fence_columns...
  [51] ✓ facts_fence_columns
  [52] eval_contradictions_cache...
  [52] ✓ eval_contradictions_cache
  [53] eval_contradictions_runs...
  [53] ✓ eval_contradictions_runs
  [54] cjk_wave_pages_chunker_version_and_source_path...
  [54] ✓ cjk_wave_pages_chunker_version_and_source_path
  [55] query_cache_search_lite...
  [55] ✓ query_cache_search_lite
  [56] query_cache_knobs_hash...
  [56] ✓ query_cache_knobs_hash
  [57] search_telemetry_rollup...
  [57] ✓ search_telemetry_rollup
  [58] edges_backfilled_at_v0_33_2...
  [58] ✓ edges_backfilled_at_v0_33_2
  [59] code_traversal_cache_v0_34...
  [59] ✓ code_traversal_cache_v0_34
  [60] oauth_clients_source_id_fk...
  [60] ✓ oauth_clients_source_id_fk
  [61] oauth_clients_federated_read_column...
  [61] ✓ oauth_clients_federated_read_column
  [62] oauth_clients_federated_read_backfill...
  [62] ✓ oauth_clients_federated_read_backfill
  [63] oauth_clients_federated_read_validate...
  [63] ✓ oauth_clients_federated_read_validate
  [64] oauth_clients_source_id_fk_restrict...
  [64] ✓ oauth_clients_source_id_fk_restrict
  [65] oauth_clients_federated_read_gin_index...
  [65] ✓ oauth_clients_federated_read_gin_index
  [66] embed_stale_partial_index...
  [66] ✓ embed_stale_partial_index
  62 migration(s) applied
(pass) v0.34.1 source-isolation regression (#861) > searchKeyword with sourceId=default excludes src-b rows [10.00ms]
(pass) v0.34.1 source-isolation regression (#861) > searchKeyword with sourceId=src-b excludes default rows [9.00ms]
(pass) v0.34.1 source-isolation regression (#861) > searchKeyword with sourceIds=[default,src-b] returns both [7.00ms]
(pass) v0.34.1 source-isolation regression (#861) > searchKeyword with sourceIds=[default] only returns default [5.00ms]
(pass) v0.34.1 source-isolation regression (#861) > searchKeyword with no source scope returns all sources [5.00ms]
(pass) v0.34.1 source-isolation regression (#861) > listPages with sourceId=default hides src-b rows [1.00ms]
(pass) v0.34.1 source-isolation regression (#861) > listPages with sourceIds=[default,src-b] returns the union [2.00ms]
(pass) v0.34.1 source-isolation regression (#861) > traverseGraph with sourceId=default does not surface src-b roots [3.00ms]
(pass) v0.34.1 source-isolation regression (#861) > traverseGraph with sourceId=src-b finds the src-b page [3.00ms]
(pass) v0.34.1 source-isolation regression (#861) > traversePaths with sourceId=default does not surface src-b paths [2.00ms]
(pass) v0.34.1 source-isolation regression (#861) > searchVector with sourceId filters HNSW candidate pool [10.00ms]
(pass) v0.34.1 source-isolation regression (#861) > AuthInfo path: ctx.sourceId scoping propagates through op handlers [58.00ms]
(pass) v0.34.1 source-isolation regression (#861) > AuthInfo.allowedSources path: ctx.auth.allowedSources widens read scope [3.00ms]
(pass) v0.34.1 source-isolation regression (#861) > #876 federated_read empty array means no federated reads [4.00ms]
(pass) v0.34.1 source-isolation regression (#861) > takes_list with sourceId scopes same-slug pages [3.00ms]
(pass) v0.34.1 source-isolation regression (#861) > takes_search with sourceIds returns only federated sources [3.00ms]
(pass) v0.34.1 source-isolation regression (#861) > takes_scorecard and takes_calibration honor source scope [6.00ms]
(pass) v0.34.1 source-isolation regression (#861) > takes MCP handlers thread ctx.sourceId and ctx.auth.allowedSources [8.00ms]

 18 pass
 0 fail
 49 expect() calls
Ran 18 tests across 1 file. [6.49s]

codex
The focused E2E passes. Because this change alters TypeScript interfaces and both engine implementations, I’m checking the repo scripts and then I’ll run a lightweight static validation if one exists before committing.
exec
/bin/bash -lc "sed -n '1,180p' package.json" in /srv/dev/repos/gbrain
 succeeded in 0ms:
{
  "name": "gbrain",
  "version": "0.35.1.1",
  "description": "Postgres-native personal knowledge brain with hybrid RAG search",
  "type": "module",
  "main": "src/core/index.ts",
  "bin": {
    "gbrain": "src/cli.ts"
  },
  "exports": {
    ".": "./src/core/index.ts",
    "./engine": "./src/core/engine.ts",
    "./types": "./src/core/types.ts",
    "./operations": "./src/core/operations.ts",
    "./minions": "./src/core/minions/index.ts",
    "./engine-factory": "./src/core/engine-factory.ts",
    "./pglite-engine": "./src/core/pglite-engine.ts",
    "./link-extraction": "./src/core/link-extraction.ts",
    "./import-file": "./src/core/import-file.ts",
    "./transcription": "./src/core/transcription.ts",
    "./embedding": "./src/core/embedding.ts",
    "./config": "./src/core/config.ts",
    "./markdown": "./src/core/markdown.ts",
    "./backoff": "./src/core/backoff.ts",
    "./search/hybrid": "./src/core/search/hybrid.ts",
    "./search/expansion": "./src/core/search/expansion.ts",
    "./ai/gateway": "./src/core/ai/gateway.ts",
    "./extract": "./src/commands/extract.ts"
  },
  "scripts": {
    "dev": "bun run src/cli.ts",
    "build": "bun build --compile --outfile bin/gbrain src/cli.ts",
    "build:all": "bun build --compile --target=bun-darwin-arm64 --outfile bin/gbrain-darwin-arm64 src/cli.ts && bun build --compile --target=bun-linux-x64 --outfile bin/gbrain-linux-x64 src/cli.ts",
    "build:admin": "cd admin && bun run build",
    "build:schema": "bash scripts/build-schema.sh",
    "build:llms": "bun run scripts/build-llms.ts",
    "build:pglite-snapshot": "bun run scripts/build-pglite-snapshot.ts",
    "test": "bash scripts/run-unit-parallel.sh",
    "test:full": "bun run verify && bash scripts/run-unit-parallel.sh && bun run test:slow && ([ -n \"$DATABASE_URL\" ] && bash scripts/run-e2e.sh || echo '[test:full] skipped E2E (no DATABASE_URL); run docker-compose -f docker-compose.ci.yml up + bun run test:e2e to include' 1>&2)",
    "verify": "bun run check:privacy && bun run check:test-names && bun run check:jsonb && bun run check:source-id-projection && bun run check:progress && bun run check:test-isolation && bun run check:wasm && bun run check:admin-build && bun run check:admin-scope-drift && bun run check:cli-exec && bun run check:system-of-record && bun run check:eval-glossary && bun run typecheck",
    "check:system-of-record": "scripts/check-system-of-record.sh",
    "check:admin-scope-drift": "scripts/check-admin-scope-drift.sh",
    "check:cli-exec": "scripts/check-cli-executable.sh",
    "check:all": "scripts/check-privacy.sh && scripts/check-test-real-names.sh && scripts/check-jsonb-pattern.sh && scripts/check-source-id-projection.sh && scripts/check-progress-to-stdout.sh && scripts/check-no-legacy-getconnection.sh && scripts/check-test-isolation.sh && scripts/check-trailing-newline.sh && scripts/check-wasm-embedded.sh && scripts/check-exports-count.sh && scripts/check-admin-build.sh && scripts/check-admin-scope-drift.sh && scripts/check-cli-executable.sh",
    "check:wasm": "scripts/check-wasm-embedded.sh",
    "check:newlines": "scripts/check-trailing-newline.sh",
    "test:e2e": "bash scripts/run-e2e.sh",
    "test:slow": "bash scripts/run-slow-tests.sh",
    "test:profile": "bash scripts/profile-tests.sh",
    "test:serial": "bash scripts/run-serial-tests.sh",
    "ci:local": "bash scripts/ci-local.sh",
    "ci:local:diff": "bash scripts/ci-local.sh --diff",
    "ci:select-e2e": "bun run scripts/select-e2e.ts",
    "typecheck": "tsc --noEmit",
    "check:jsonb": "scripts/check-jsonb-pattern.sh",
    "check:source-id-projection": "scripts/check-source-id-projection.sh",
    "check:privacy": "scripts/check-privacy.sh",
    "check:eval-glossary": "scripts/check-eval-glossary-fresh.sh",
    "check:test-names": "scripts/check-test-real-names.sh",
    "check:progress": "scripts/check-progress-to-stdout.sh",
    "check:exports-count": "scripts/check-exports-count.sh",
    "check:admin-build": "scripts/check-admin-build.sh",
    "check:test-isolation": "scripts/check-test-isolation.sh",
    "postinstall": "command -v gbrain >/dev/null 2>&1 && gbrain apply-migrations --yes --non-interactive || echo '[gbrain] postinstall skipped. If installed via bun install -g github:...: run `gbrain doctor` and `gbrain apply-migrations --yes` manually. See https://github.com/garrytan/gbrain/issues/218' 1>&2",
    "prepublish:clawhub": "bun run build:all",
    "publish:clawhub": "clawhub package publish . --family bundle-plugin"
  },
  "openclaw": {
    "compat": {
      "pluginApi": ">=2026.4.0"
    },
    "extensions": [
      "./src/openclaw-context-engine.ts"
    ]
  },
  "dependencies": {
    "@ai-sdk/anthropic": "^3.0.71",
    "@ai-sdk/google": "^3.0.64",
    "@ai-sdk/openai": "^3.0.53",
    "@ai-sdk/openai-compatible": "^2.0.41",
    "@anthropic-ai/sdk": "^0.30.0",
    "@aws-sdk/client-s3": "^3.1028.0",
    "@dqbd/tiktoken": "^1.0.22",
    "@electric-sql/pglite": "0.4.3",
    "@jsquash/avif": "^2.1.1",
    "@jsquash/png": "^3.1.1",
    "@modelcontextprotocol/sdk": "1.29.0",
    "ai": "^6.0.168",
    "cookie-parser": "^1.4.7",
    "cors": "^2.8.5",
    "eventsource-parser": "^3.0.8",
    "exifr": "^7.1.3",
    "express": "^5.1.0",
    "express-rate-limit": "^7.5.0",
    "gray-matter": "^4.0.3",
    "heic-decode": "^2.1.0",
    "marked": "^18.0.0",
    "openai": "^4.0.0",
    "pgvector": "^0.2.0",
    "postgres": "^3.4.0",
    "tree-sitter-wasms": "0.1.13",
    "web-tree-sitter": "0.22.6",
    "zod": "^4.3.6"
  },
  "devDependencies": {
    "@types/bun": "latest",
    "@types/cookie-parser": "^1.4.7",
    "@types/cors": "^2.8.19",
    "@types/express": "^5.0.6",
    "bun-types": "^1.3.13",
    "typescript": "^5.6.0"
  },
  "trustedDependencies": [
    "@electric-sql/pglite"
  ],
  "engines": {
    "bun": ">=1.3.10"
  },
  "license": "MIT"
}

exec
/bin/bash -lc 'rg -n "typecheck|tsc|lint|ci:local:diff|test:e2e" package.json bunfig.toml tsconfig.json' in /srv/dev/repos/gbrain
 succeeded in 0ms:
package.json:39:    "test:full": "bun run verify && bash scripts/run-unit-parallel.sh && bun run test:slow && ([ -n \"$DATABASE_URL\" ] && bash scripts/run-e2e.sh || echo '[test:full] skipped E2E (no DATABASE_URL); run docker-compose -f docker-compose.ci.yml up + bun run test:e2e to include' 1>&2)",
package.json:40:    "verify": "bun run check:privacy && bun run check:test-names && bun run check:jsonb && bun run check:source-id-projection && bun run check:progress && bun run check:test-isolation && bun run check:wasm && bun run check:admin-build && bun run check:admin-scope-drift && bun run check:cli-exec && bun run check:system-of-record && bun run check:eval-glossary && bun run typecheck",
package.json:47:    "test:e2e": "bash scripts/run-e2e.sh",
package.json:52:    "ci:local:diff": "bash scripts/ci-local.sh --diff",
package.json:54:    "typecheck": "tsc --noEmit",

exec
/bin/bash -lc 'git diff --check' in /srv/dev/repos/gbrain
 succeeded in 0ms:
codex
Whitespace checks are clean. I’m running `bun run typecheck` next because the changed option types flow through public engine interfaces and op handlers.
exec
/bin/bash -lc 'bun run typecheck' in /srv/dev/repos/gbrain
 succeeded in 13987ms:
codex
The focused test and typecheck both pass. I’m going to stage only the tracked source/test/TODO files involved in the source-isolation fix; the untracked orchestration files and `.gbrain-source` are local state and will stay untouched.
  ✓ Inspect dirty state and repo guidance to identify a safe narrow slice
  ✓ Implement only the owned slice without overwriting unrelated work
  ✓ Run focused validation for the slice
  → Commit verified changes or create a blocker artifact
exec
/bin/bash -lc 'git status --short' in /srv/dev/repos/gbrain
 succeeded in 0ms:
 M TODOS.md
 M src/core/engine.ts
 M src/core/operations.ts
 M src/core/pglite-engine.ts
 M src/core/postgres-engine.ts
 M src/core/think/gather.ts
 M src/core/think/index.ts
 M test/e2e/source-isolation-pglite.test.ts
?? .auto/
?? .gbrain-source

exec
/bin/bash -lc 'git diff --stat' in /srv/dev/repos/gbrain
 succeeded in 0ms:
 TODOS.md                                 |   2 +-
 src/core/engine.ts                       |   8 ++
 src/core/operations.ts                   |   5 ++
 src/core/pglite-engine.ts                |  53 ++++++++++++-
 src/core/postgres-engine.ts              |  32 +++++++-
 src/core/think/gather.ts                 |  16 +++-
 src/core/think/index.ts                  |   5 ++
 test/e2e/source-isolation-pglite.test.ts | 123 ++++++++++++++++++++++++++++++-
 8 files changed, 233 insertions(+), 11 deletions(-)

codex
I’ve confirmed the final tracked diff is exactly the source-isolation slice. Next I’m staging those eight files explicitly and committing the verified fix.
exec
/bin/bash -lc 'git add TODOS.md src/core/engine.ts src/core/operations.ts src/core/pglite-engine.ts src/core/postgres-engine.ts src/core/think/gather.ts src/core/think/index.ts test/e2e/source-isolation-pglite.test.ts' in /srv/dev/repos/gbrain
 succeeded in 0ms:
codex
The intended files are staged. I’m doing one last cached diff/status check before creating the commit.
exec
/bin/bash -lc 'git diff --cached --check' in /srv/dev/repos/gbrain
 succeeded in 0ms:
exec
/bin/bash -lc 'git diff --cached --stat' in /srv/dev/repos/gbrain
 succeeded in 0ms:
 TODOS.md                                 |   2 +-
 src/core/engine.ts                       |   8 ++
 src/core/operations.ts                   |   5 ++
 src/core/pglite-engine.ts                |  53 ++++++++++++-
 src/core/postgres-engine.ts              |  32 +++++++-
 src/core/think/gather.ts                 |  16 +++-
 src/core/think/index.ts                  |   5 ++
 test/e2e/source-isolation-pglite.test.ts | 123 ++++++++++++++++++++++++++++++-
 8 files changed, 233 insertions(+), 11 deletions(-)

exec
/bin/bash -lc 'git status --short' in /srv/dev/repos/gbrain
 succeeded in 0ms:
M  TODOS.md
M  src/core/engine.ts
M  src/core/operations.ts
M  src/core/pglite-engine.ts
M  src/core/postgres-engine.ts
M  src/core/think/gather.ts
M  src/core/think/index.ts
M  test/e2e/source-isolation-pglite.test.ts
?? .auto/
?? .gbrain-source

codex
Cached checks are clean, with only the local untracked orchestration artifacts left outside the commit. I’m creating the commit now.
exec
/bin/bash -lc 'git commit -m "fix: source-scope takes reads"' in /srv/dev/repos/gbrain
 succeeded in 0ms:
[master def75b6] fix: source-scope takes reads
 8 files changed, 233 insertions(+), 11 deletions(-)

codex
The commit landed. I’m checking the final worktree state and commit identity so the close-out is concrete.
exec
/bin/bash -lc 'git log --oneline -3' in /srv/dev/repos/gbrain
 succeeded in 0ms:
def75b6 fix: source-scope takes reads
f004a27 v0.35.1.1: longmemeval fix wave (adapter + slug + gateway-wire) (#1056)
3933eb6 v0.35.1.0: embedder shootout prereqs (pricing + gateway export + --resume-from) (#1055)

exec
/bin/bash -lc 'git show --stat --oneline --no-renames HEAD' in /srv/dev/repos/gbrain
 succeeded in 0ms:
def75b6 fix: source-scope takes reads
 TODOS.md                                 |   2 +-
 src/core/engine.ts                       |   8 ++
 src/core/operations.ts                   |   5 ++
 src/core/pglite-engine.ts                |  53 ++++++++++++-
 src/core/postgres-engine.ts              |  32 +++++++-
 src/core/think/gather.ts                 |  16 +++-
 src/core/think/index.ts                  |   5 ++
 test/e2e/source-isolation-pglite.test.ts | 123 ++++++++++++++++++++++++++++++-
 8 files changed, 233 insertions(+), 11 deletions(-)

exec
/bin/bash -lc 'git status --short' in /srv/dev/repos/gbrain
 succeeded in 0ms:
?? .auto/
?? .gbrain-source

codex
Tracked changes are committed; only `.auto/` and `.gbrain-source` remain untracked local state. I’ll mark the plan complete and summarize the verified deliverable.
  ✓ Inspect dirty state and repo guidance to identify a safe narrow slice
  ✓ Implement only the owned slice without overwriting unrelated work
  ✓ Run focused validation for the slice
  ✓ Commit verified changes or create a blocker artifact
codex
Committed verified fix:

`def75b6 fix: source-scope takes reads`

Implemented the active high-priority TODO slice: `takes_list`, `takes_search`, `takes_scorecard`, `takes_calibration`, and `think` gather now thread scalar/federated source scope through PGLite and Postgres, with regression coverage for same-slug and federated source isolation.

Validation run:
- `bun test test/e2e/source-isolation-pglite.test.ts`
- `git diff --check`
- `bun run typecheck`
- `git diff --cached --check`

Final worktree has only untracked local state left untouched: `.auto/` and `.gbrain-source`.
tokens used
47,327
Committed verified fix:

`def75b6 fix: source-scope takes reads`

Implemented the active high-priority TODO slice: `takes_list`, `takes_search`, `takes_scorecard`, `takes_calibration`, and `think` gather now thread scalar/federated source scope through PGLite and Postgres, with regression coverage for same-slug and federated source isolation.

Validation run:
- `bun test test/e2e/source-isolation-pglite.test.ts`
- `git diff --check`
- `bun run typecheck`
- `git diff --cached --check`

Final worktree has only untracked local state left untouched: `.auto/` and `.gbrain-source`.

[hermes] codex velocity worker exited with 0 at 2026-06-02T17:31:10Z
