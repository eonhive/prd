# PRD

**Portable Responsive Document**

PRD is a **structured, profile-based, portable document format and ecosystem** designed to support responsive document behavior beyond static traditional formats like PDF.

PRD is intended to preserve the strengths of portable documents while improving:

* responsive reading
* semantic structure
* profile-aware behavior
* long-term extensibility
* modern viewing experiences

---

## What PRD is

PRD is:

* a portable document/package format
* a manifest-first system
* a structured content model
* a profile-based architecture
* a foundation for viewer and studio tooling
* a disciplined extension-ready ecosystem

PRD is **not**:

* just a PDF clone
* just a zipped website
* just a viewer app
* just a crypto document idea

---

## Source of truth

Implementation and doc work should follow the canonical docs in this order:

1. `docs/foundation/04_PRD/PRD_FOUNDATION.md`
2. `docs/decisions/PRD_DECISIONS.md`
3. `docs/foundation/04_PRD/PRD_GLOSSARY.md`
4. `docs/foundation/04_PRD/PRD_ROADMAP.md`
5. `docs/history/PRD_Project_History_Record.md`
6. the specific target doc being updated

Supporting control docs:

* `docs/architecture/PRD_SYSTEM_BLUEPRINT.md`
* `docs/architecture/PRD_SYSTEM_ARCHITECTURE.md`
* `docs/governance/PRD_PROFILE_REGISTRY.md`
* `docs/governance/PRD_PROMPT_DOCTRINE.md`
* `docs/prompts/PRD_MASTER_PROMPTS.md`

---

## Canonical Reading Paths

Start at:

* `docs/README.md`

Use these focused paths from there:

* core format and package canon
  * `docs/core/PRD_CONTAINER_FORMAT.md`
  * `docs/core/PRD_MINIMAL_VALID_SPEC.md`
  * `docs/core/PRD_MANIFEST_DRAFT.md`
  * `docs/core/PRD_PACKAGE_LAYOUT_DRAFT.md`
  * `docs/core/PRD_VERSIONING_POLICY.md`
* runtime contracts
  * `docs/runtime/PRD_CAPABILITY_MODEL.md`
  * `docs/runtime/PRD_CONFORMANCE.md`
  * `docs/runtime/PRD_CLI_JSON_CONTRACT.md`
* control docs
  * `docs/decisions/PRD_DECISIONS.md`
  * `docs/governance/PRD_PROFILE_REGISTRY.md`
  * `docs/governance/PRD_RELEASE_POLICY.md`
  * `docs/governance/PRD_HOSTING_RUNBOOK.md`
* product boundaries
  * `docs/product/PRD_PRODUCT_BOUNDARIES.md`
  * `docs/product/PRD_AUTHORING_WORKFLOW.md`
  * `docs/product/PRD_IMPORT_EXPORT_MATRIX.md`
* prompt packs and doctrine
  * `docs/governance/PRD_PROMPT_DOCTRINE.md`
  * `docs/prompts/PRD_MASTER_PROMPTS.md`

---

## Core direction

PRD is built around a few core pillars:

* **Portable**: documents should remain transferable and viewable as files/packages
* **Responsive**: content should adapt intelligently across device sizes and contexts
* **Structured**: documents should preserve meaningful semantic structure
* **Profile-based**: different document types should be supported through explicit profiles
* **Extensible**: future advanced capabilities should attach through disciplined extensions

---

## First-class profiles

PRD is designed to support first-class profiles such as:

* `general-document`
* `comic`
* `storyboard`

Document kinds such as:

* `article`
* `report`
* `resume`
* `portfolio`
* `magazine`

currently belong inside the `general-document` family unless later canon promotes them separately.
`web novel` currently belongs inside the `general-document` family.
`manhua` and `manhwa` currently belong inside the `comic` family.

Comics and storyboards are intentional parts of the system design, not afterthoughts.

---

## Repo purpose

This repository is the early implementation home for the PRD foundation.

The initial goal is **not** to build the full ecosystem at once.

The initial goal is to establish a clean executable base for:

* manifest design
* package layout
* profile modeling
* validation
* example PRD packages
* a minimal viewer

---

## Current MVP scope

The first implementation phase focuses on:

* manifest schema
* structured content schema
* validator CLI
* example PRD packages
* minimal web viewer
* foundational documentation

Explicitly out of scope for the first foundation layer:

* crypto ownership systems
* payment/commerce systems
* full encryption systems
* full signing/authenticity stack
* live collaborative/network behavior
* giant runtime/script systems
* broad conversion/import platform work

---

## Current implementation scope

Current implementation-facing assumptions in this repo:

* canonical core profile IDs are `general-document`, `comic`, and `storyboard`
* `responsive-document` is treated only as a legacy alias that normalizes to `general-document`
* localization is optional and lean at the manifest boundary
* resume remains a document kind inside the `general-document` family, not a promoted top-level canonical profile
* web novels are treated as `general-document` family works
* manhua and manhwa are treated as `comic` family works

This repo is trying to prove a serious base format and toolchain, not every future PRD feature at once.

---

## Repository structure

```text
PRD/
  AGENTS.md
  README.md
  apps/
  docs/
  examples/
  packages/
  schemas/
  scripts/
```

Current docs structure:

```text
docs/
  architecture/
  archive/
  core/
  decisions/
  extensions/
  foundation/
  governance/
  history/
  market/
  product/
  profiles/
  prompts/
  runtime/
```

Current implementation structure:

```text
packages/
  prd-types/
  prd-validator/
  prd-packager/
  prd-converter/
  prd-cli/
  prd-viewer-core/

apps/
  prd-viewer-web/

examples/
  document-basic/
  document-segmented-basic/
  resume-basic/
  comic-basic/
  storyboard-basic/
```

---

## Package model direction

A conceptual PRD package looks like:

```text
my-document.prd/
  manifest.json
  content/
  assets/
  profiles/
  extensions/
  protected/
```

Key ideas:

* `manifest.json` is the canonical structural source of truth
* core `assets` are packaged reusable resources; linked supplemental references belong under `attachments/`
* `content/` holds structured document content
* `assets/` holds declared reusable assets
* `profiles/` supports profile-specific specialization
* `extensions/` holds declared extension data
* `protected/` is reserved for future protected/private data flows

---

## Commands

The current top-level scripts are:

* `pnpm build`
* `pnpm typecheck`
* `pnpm test`
* `pnpm docs:check`
* `pnpm codex:check`
* `pnpm codex:pack`
* `pnpm codex:run:web`
* `pnpm dev:web`
* `pnpm viewer:demo:assets`
* `pnpm viewer:demo:build`
* `pnpm viewer:demo:dev`
* `pnpm examples:pack`
* `pnpm examples:validate`
* `pnpm examples:smoke`
* `pnpm foundation:gate`
* `pnpm runtime:conformance`
* `pnpm consumer:smoke:npm`
* `pnpm release:audit:registry`
* `pnpm release:check`

Docs consistency guard scope:

- `pnpm docs:check` enforces canonical doc-path usage for `docs/**` plus root control docs (`README.md`, `AGENTS.md`).
- Optional root-doc enforcement is available via `node ./scripts/check-docs-consistency.mjs --include-root-docs` for selected non-archive root docs (`BUILD_STATUS.md`, `NEXT_STEPS.md`).

Example CLI usage:

```bash
prd init ./my-prd --profile general-document
prd import markdown ./source.md --out ./my-prd-from-markdown
prd import images ./pages --profile comic --out ./my-comic
prd validate <path>
prd inspect <path>
prd pack <path> --out ./out.prd [--container <zip|prd>]
prd sign ./out.prd --key ./private.pem --out ./signed.prd
prd verify ./signed.prd --trusted-key ./public.pem --json
```

CLI output/exit-code contract: `packages/prd-cli/README.md`.
Versioned machine-readable JSON contract snippets: `docs/runtime/PRD_CLI_JSON_CONTRACT.md`.
Published reference-viewer runtime corpus: `examples/runtime-conformance/runtime-conformance-manifest.json`.
Public product and ecosystem boundaries: `docs/product/PRD_PRODUCT_BOUNDARIES.md`.
Current authoring workflow: `docs/product/PRD_AUTHORING_WORKFLOW.md`.
Import/export sequencing matrix: `docs/product/PRD_IMPORT_EXPORT_MATRIX.md`.
Versioning policy across format, manifest, runtime, and npm tooling surfaces: `docs/core/PRD_VERSIONING_POLICY.md`.

Hosted viewer demo workflow:

```bash
pnpm viewer:demo:assets
pnpm viewer:demo:build
pnpm viewer:demo:build:cloudflare
pnpm viewer:demo:check:cloudflare
pnpm viewer:demo:preview:cloudflare
pnpm viewer:demo:build:github-pages
pnpm viewer:demo:dev
```

`viewer:demo:assets` packs canonical examples and copies selected `.prd` archives into the web viewer's ignored `public/examples/` directory for the hosted demo. Those hosted samples are demo assets only; they do not change PRD's packaged-first loading contract.

The hosted app has four public routes in one deployable Vite build: `/` is Home, `/viewer/` is the reference Web Viewer workspace, `/convert/` is the local conversion workspace, and `/docs/` is the public docs index. The intended production host is Cloudflare Workers Static Assets at `prd.eonhive.com`; GitHub Pages remains the temporary staging/fallback path served beneath the configured `/prd/` base path. Hosting operations are tracked in [the hosting runbook](docs/governance/PRD_HOSTING_RUNBOOK.md).

The viewer translates authored IDs and same-document fragment links into namespaced, viewer-local DOM targets. Document, content-node, panel, and frame targets stay separate from viewer controls, even when a package uses IDs such as `document-stage` or `package-details`. These generated targets are an app detail, not a package-ID requirement. In panel-navigation or storyboard review-grid mode, selecting an outline item activates that panel/frame and moves keyboard focus to its viewing stage. Invalid packages show validation errors rather than being described as an unsupported runtime entry mode.

The public `/docs/` route is a user-friendly navigation layer over canonical repo docs. It does not replace `docs/`, and it intentionally does not link the tracked `codex/` operational planning files.

The public demo is reachable at [prd.eonhive.com](https://prd.eonhive.com/). Home uses bounded, wrapping hero copy; navigation and the open action remain available on narrow screens. The Viewer identifies the opened package, distinguishes invalid packages from an empty workspace, and puts loaded content ahead of its rails on narrow screens. Docs provides section jump links and keeps hosting notes in a disclosure. These changes do not alter package parsing or eager in-memory loading.

Authoring command availability: npm CLI `0.3.0`, verified November 25, 2026, includes `prd init`, `prd import markdown`, `prd import images`, `prd import html`, `prd convert`, `prd sign`, and `prd verify`, alongside `pack`, `validate`, and `inspect`. Install it with `npm install -g @eonhive/prd-cli@0.3.0`. See the [CLI guide](packages/prd-cli/README.md#command-availability) for supported subsets and Node requirements.

Live HTTP/package checks are not a substitute for browser launch QA. Mobile rendering, keyboard/file-picker behavior, drag/drop, route refresh, and theme persistence must be verified on the deployed revision before the launch checklist is closed.

Cloudflare Workers Builds should use the repository root, Node 22, build command `pnpm viewer:demo:build:cloudflare`, and deploy command `pnpm exec wrangler deploy`. Root `wrangler.toml` points to `apps/prd-viewer-web/dist` with native SPA routing. Do not use `wrangler pages deploy` or set the project root to `apps/prd-viewer-web`; the build needs root access to build the CLI and pack hosted sample archives before Vite. No backend Worker script is needed, and user-selected packages remain in the browser.


## Contributor MVP gate (no npm credentials required)

Use this flow when contributing in the monorepo before opening a PR.

For the full contributor workflow and checklist, see `docs/contributing.md`.

### 1) Install and keep local workspace links

PRD packages resolve locally through pnpm workspace linking plus semver-compatible internal package ranges.
The repo pins that behavior in [`.npmrc`](.npmrc) with `link-workspace-packages=true`.
That keeps changes in `packages/*` immediately available to `apps/*` and other packages without publishing to npm, while still producing consumer-safe package metadata for npm releases.

Run:

```bash
pnpm install
```

Expected outcome:

* install completes successfully
* internal dependencies resolve to local workspace packages (not downloaded published versions)
* you can edit one package and use it from another package immediately

### 2) Run the required local MVP checks

Run the full gate from repo root:

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm examples:smoke
```

`pnpm examples:smoke` is the canonical aggregate smoke command for this repo.
Use `pnpm examples:smoke -- --json-summary` when you need machine-readable outputs for CI annotations and reporting.

Expected outcome:

* `pnpm typecheck`: exits 0 with no TypeScript type errors
* `pnpm test`: exits 0 with all tests passing
* `pnpm build`: exits 0 and builds all workspace targets
* `pnpm examples:smoke`: exits 0 after running smoke scripts for `document-basic`, `resume-basic`, `comic-basic`, and `storyboard-basic`
* `pnpm examples:smoke -- --json-summary`: exits 0 and writes JSON summaries for CI annotation under `examples/dist/smoke-summaries/`
* `pnpm runtime:conformance`: exits 0 and writes the reference-viewer runtime summary under `examples/dist/runtime-conformance-summary.json`

If all four pass, the local MVP contributor gate is considered green.

The contributor gate command names above should always match the root `package.json` scripts (`typecheck`, `test`, `build`, `examples:smoke`).

### 3) Changesets vs. non-publishing changes

Use a changeset when your work is intended to change versioned package outputs (for example: public API changes, behavior changes that should ship in a package release, or package dependency/version updates) and is intended for the automated `main`-branch release flow.

Do **not** add a changeset for repository-only work that is not intended for package publication (for example: internal docs, planning notes, or other non-releasable maintenance).

Release publication remains CI-driven from `main`; do not manually publish from feature branches or local workstations except for explicit maintainer emergency recovery.

When a change touches release/check flows, keep smoke gates documented and aligned:

* `pnpm release:check` should include the smoke gate via canonical `pnpm examples:smoke`
* CI/release automation that needs annotations should run `pnpm examples:smoke -- --json-summary`

### 4) npm publication policy during MVP

The public npm preview is live for the core PRD tooling packages.
Contributors should still focus on local workspace validation and MVP gate health; npm credentials are **not** required to contribute or verify normal development work.

## Current loading baseline

The current PRD reference stack is:

* packaged-first
* offline-first for the base readable path
* eager whole-package in-memory in the reference viewer and current inspection tooling

This repo does **not** currently claim streaming, range requests, worker unzip, or lazy section fetch as part of core PRD validity or conformance.

### Install from npm

The public npm surface is an **independently versioned, pre-1.0 preview** under the **eonhive** org. Verified on November 25, 2026:

| Package | Verified npm `latest` |
| --- | --- |
| [`@eonhive/prd-types`](https://www.npmjs.com/package/@eonhive/prd-types) | `0.1.1` |
| [`@eonhive/prd-validator`](https://www.npmjs.com/package/@eonhive/prd-validator) | `0.2.0` |
| [`@eonhive/prd-packager`](https://www.npmjs.com/package/@eonhive/prd-packager) | `0.2.0` |
| [`@eonhive/prd-converter`](https://www.npmjs.com/package/@eonhive/prd-converter) | `0.2.0` |
| [`@eonhive/prd-cli`](https://www.npmjs.com/package/@eonhive/prd-cli) | `0.3.0` |

The baseline tooling requires **Node.js 20+**; HTML conversion needs Node 20.19+ and optional parsing, while PDF conversion needs Node 22.13+ and its optional PDF dependencies. The viewer packages stay private and are not part of the npm publish set.

The repo root also includes [`.nvmrc`](.nvmrc) pinned to Node 22 so local release and Codex sessions can match the release workflow directly.

```bash
npm install -g @eonhive/prd-cli@0.3.0
prd init ./my-first-prd --profile general-document
prd import markdown ./source.md --out ./my-first-prd-from-markdown
prd import images ./pages --profile comic --out ./my-first-comic
prd validate path/to/package.prd
```

Without a global install:

```bash
npx @eonhive/prd-cli@0.3.0 init ./my-first-prd --profile general-document
npx @eonhive/prd-cli@0.3.0 import markdown ./source.md --out ./my-first-prd-from-markdown
npx @eonhive/prd-cli@0.3.0 import images ./frames --profile storyboard --out ./my-first-board
npx @eonhive/prd-cli@0.3.0 validate path/to/examples/document-basic
npx @eonhive/prd-cli@0.3.0 pack path/to/examples/document-basic --out ./out.prd
```

`prd validate` accepts a `.prd` archive or an unpacked package directory. For programmatic use, depend on `@eonhive/prd-validator` and import `@eonhive/prd-validator/node` for filesystem validation (`validatePackage`).

CLI `0.3.0` also supports the [PRD 1.0 binary envelope](docs/core/PRD_CONTAINER_FORMAT.md) through `prd pack ./document --out ./document.prd --container prd`. Its first bytes are `50 52 44 00`. Default output remains ordinary ZIP for older consumers; current readers accept both and apply bounded archive checks. The envelope provides identification only.

The separate optional [signature-v1 extension](docs/extensions/PRD_SIGNATURE_V1.md) adds local Ed25519 signing and exact logical-file SHA-256 coverage through `prd sign` / `prd verify`, published in CLI `0.3.0`. Verification requires an independently trusted matching public key; embedded keys are not automatically trusted. The Viewer shows verification status and blocks known-invalid signatures while preserving unsigned readability. Encryption, certificates and key-management infrastructure remain outside this slice.

Source and issues: [github.com/eonhive/PRD](https://github.com/eonhive/PRD).

Release management uses **Changesets** plus the GitHub Actions Release workflow on `main`. Do not publish from an ad hoc local machine. Use:

* `pnpm changeset` to record package changes
* `pnpm release:bootstrap` to inspect historical first-preview state; it is retired from current CI and excludes the converter
* `pnpm release:check` for the release gate (including canonical `pnpm examples:smoke`)
* `pnpm release:preflight` to verify npm token auth, `eonhive` org membership and the five independently versioned public package targets
* `pnpm release:audit:registry` to verify published npm metadata contains no `workspace:*` dependencies and that `latest` points to the expected version
* `pnpm release:status` to inspect pending release state

The release workflow publishes through Changesets on `main` after the Node 22 gate and authenticated preflight pass. Its five-package catalog includes `@eonhive/prd-converter`; versions are independent. Runs are serialized, and the completed original bootstrap is retired from CI. Consumer verification runs only after an actual publish, checks out that release commit, audits each package's expected version/`latest`/dependency metadata, then exercises package operations, authoring/import and SDK/CLI conversion with exact per-package versions. The same 48-step consumer runner checks local tarballs before publication. Internal release/registry/consumer summaries are v0.2; public document CLI JSON contracts stay unchanged. Verified on November 25: npm `latest` is CLI `0.3.0`, converter/packager/validator `0.2.0`, and unchanged types `0.1.1`. The registry audit and all 48 published-consumer checks pass. The four new releases have verified provenance bound to the main Release workflow; historical types `0.1.1` has a verified registry signature but no advertised provenance. See [release policy](docs/governance/PRD_RELEASE_POLICY.md), [verification record](docs/governance/PRD_NPM_RELEASE_RUNBOOK.md#published-release-verification--november-25-2026) and [version-surface policy](docs/core/PRD_VERSIONING_POLICY.md).

`pnpm foundation:gate` is now the canonical repo-level conformance gate. It runs build, tests, docs consistency, example validation, and aggregate example smoke checks, then emits `examples/dist/foundation-gate-summary.json`.

`pnpm runtime:conformance` is the canonical reference-viewer runtime corpus check. It evaluates the published fixtures in `examples/runtime-conformance/runtime-conformance-manifest.json` and emits `examples/dist/runtime-conformance-summary.json`.

`pnpm archive:mutations` builds the validator and runs a bounded, seeded ZIP/envelope mutation campaign in a timed child process. It emits `examples/dist/archive-mutation-check.json`; use `-- --seed 42 --iterations 2000 --out ./examples/dist/mutations.json` to select a reproducible run. Small safety-oracle campaigns also run in the normal tests. See [scope and limits](docs/core/PRD_CONTAINER_FORMAT.md#bounded-mutation-checks-october-30-2026); this is regression coverage, not exhaustive fuzz or browser acceptance.

`pnpm consumer:smoke:npm` installs the five published packages in a clean temporary project. For the current CLI release, it requires 48 checks: package operations, all three profile starters, Markdown and comic/storyboard image imports with directory/archive validation and inspection, HTML import, SDK source/report preservation and CLI conversion. The independently versioned `prd-external-consumer-smoke-v0.2` summary records `authoringRequired`; CI uses `--workspace-versions` to install each release-commit version exactly. The same runner checks local tarballs before publication. A local pass does not establish npm availability.

The npm preview line started at `0.1.0`, which leaked `workspace:*` dependency metadata for some published packages. The consumer-safe `0.1.1` patch established the earlier clean preview; broken `0.1.0` versions remain deprecated with upgrade guidance. The independently versioned release above supersedes that baseline for CLI, converter, packager and validator. The tooling remains a pre-1.0 public preview.

### Codex Run Environment

For Codex-driven work, use the repo-local run actions instead of manually piecing together commands:

* `pnpm codex:check`
  Runs `typecheck`, `test`, `build`, and `examples:validate` in one predictable sequence.
* `pnpm codex:pack`
  Builds the workspace and produces the example `.prd` archives under `examples/dist/`.
* `pnpm codex:run:web`
  Builds the workspace, packs the example archives, and starts the web viewer.
* `pnpm viewer:demo:build`
  Packs canonical examples, prepares hosted sample assets, and builds the deployable PRD Web Viewer demo.
* `pnpm viewer:demo:build:cloudflare`
  Builds the hosted viewer demo for the root-domain Cloudflare Workers production path.
* `pnpm viewer:demo:check:cloudflare`
  Rebuilds production assets and validates the Workers deployment with an unauthenticated dry run.
* `pnpm viewer:demo:check:hosted`
  Checks Home/Viewer/Convert/Docs HTTP routes, entry assets, sample archive validity, and matching inspection JSON. Writes `examples/dist/viewer-hosted-smoke-summary.json`; use `-- --url https://your-host/base/` for a preview or staging deployment. Add `--build-dir apps/prd-viewer-web/dist` to compare every emitted JS/CSS file, including conversion workers and lazy chunks, against a reviewed build for that hosting base. This verifies delivery; browser execution and launch acceptance remain separate.
* `pnpm viewer:demo:preview:cloudflare`
  Rebuilds production assets and serves them through the local Workers runtime.
* `pnpm viewer:demo:deploy:cloudflare`
  Rebuilds and publishes the static app to the authorized Cloudflare account. Requires Cloudflare authentication, not npm credentials.
* `pnpm viewer:demo:build:github-pages`
  Builds the hosted viewer demo for the GitHub Pages `/prd/` staging/fallback path.
* `pnpm viewer:demo:dev`
  Prepares hosted sample assets and starts the PRD Web Viewer demo locally.

Codex desktop also reads [`.codex/environments/environment.toml`](.codex/environments/environment.toml) for this workspace. That file now defines:

* `Web Viewer`
* `Check`
* `Release Check`
* `Build`
* `Tests`
* `Pack Examples`
* `Validate Examples`

The environment setup step runs `pnpm install` in the project root when Codex creates a fresh worktree for this repo.

The repo also now includes [`.github/workflows/codex-ci.yml`](.github/workflows/codex-ci.yml), which runs the same Codex check flow automatically on pushes, pull requests, and manual workflow dispatch.

For release automation, the repo also includes [`.github/workflows/release.yml`](.github/workflows/release.yml), which gates npm publication through Changesets and CI on `main`.

The hosted PRD Web Viewer demo has a [GitHub Pages fallback workflow](.github/workflows/viewer-demo-pages.yml). The workflow builds with `PRD_VIEWER_BASE_PATH=/prd/` and deploys `apps/prd-viewer-web/dist`, with `/prd/` as Home, `/prd/viewer/` as the viewer workspace route, `/prd/convert/` as Convert, and `/prd/docs/` as the public docs index. The public app is reachable at `prd.eonhive.com`; production pipeline confirmation and remaining launch QA are tracked in the hosting runbook. Workers uses native SPA fallback; the GitHub Pages workflow separately copies `index.html` to `404.html` for route refresh support.

---

## Example flow

1. Run `pnpm codex:check`
2. Run `pnpm viewer:demo:dev`
3. Open PRD Home at `/` for the six-chapter Living Document experience, with light/dark, motion, quality, and opt-in sound controls
4. Open the viewer workspace at `/viewer/`, then load a hosted sample archive or choose/drag a `.prd` archive into the viewer drop zone
5. Open the public docs index at `/docs/`
6. Confirm package status, package facts, manifest metadata, localization/attachments, and rendered content in the reference viewer

Current example behavior:

* `document-basic` is the canonical small structured `general-document` example using `content/root.json` and now demonstrates structured links, tables, charts, packaged audio media, one bundled attachment, and a French localized resource overlay for both content and small reader-facing metadata, including localized cover and inline image selection
* `document-segmented-basic` proves the Phase 3 segmentation path for larger `general-document` works by keeping one canonical root and moving top-level sections into packaged files under `content/sections/`; it also carries one lean collection membership through manifest `identity` and `public`
* `resume-basic` is a resume-flavored structured `general-document` example that keeps authored resume metadata under `profiles/resume.json`, uses `presentation: "scan"` for a scan-oriented resume viewer surface, and includes supplemental manifest `identity` and `public` references
* `comic-basic` is now the canonical structured `comic` example using `content/root.json` with image-backed panel cards, optional panel navigation, and one lean manifest-declared series membership
* `storyboard-basic` is now the canonical structured `storyboard` example using `content/root.json` with image-backed frames and optional review-grid behavior

The web viewer also now exposes a locale switcher when a package declares localization and includes localized content mappings under `content/locales/index.json`. For `general-document`, the preferred path is one shared structured root plus localized resource overlays; those overlays can localize both the document body and small reader-facing metadata such as summary, cover, lean collection/series labels, and declared image-node asset selection. Full alternate locale roots remain an escape hatch, but they are not the canonical example path.

The reference viewer also now surfaces declared attachments as supplemental links. Bundled attachments resolve from `attachments/`, while linked attachments remain optional external references and do not replace the packaged base open path.

Larger `general-document` packages may now also segment top-level sections into packaged files under `content/sections/` while keeping `manifest.entry` pointed at `content/root.json`. This keeps the small-path example small while still giving bigger works a disciplined scaling path.

Across packages, PRD now also uses a lean collection/series relationship model in the manifest rather than a spine or package-of-packages container. Stable grouping refs live under `identity`, small display labels live under `public`, and richer about-the-series material still belongs in content or attachments.

---

## Architecture boundary

The [Living Homepage implementation](docs/product/PRD_LIVING_HOMEPAGE.md) uses a pinned uRK runtime only in the web app. Native scrolling transforms one persistent document presentation, and Chapter 05 embeds the existing reference Viewer with valid example packages. The format and viewer-core packages do not depend on uRK. See the app's [runtime provenance](apps/prd-viewer-web/vendor/README.md) before updating the pinned dependency snapshots.

This monorepo preserves the PRD boundary between format and viewer:

* format packages own manifests, profiles, validation, packaging, and package rules
* `packages/prd-viewer-core` owns open behavior and rendering-model support logic
* `apps/prd-viewer-web` owns browser UI and web delivery concerns

The app does not define PRD validity, and the format packages do not depend on React UI code.

The public product boundary is locked in [PRD_PRODUCT_BOUNDARIES.md](docs/product/PRD_PRODUCT_BOUNDARIES.md): core PRD defines package validity, the reference stack proves implementation truth, and Studio/Cloud/SDK/PRDc remain optional product or ecosystem layers above the core.

---

## Development priorities

The preferred build order is:

1. lock repo rules in `AGENTS.md`
2. define manifest schema
3. define base content schema
4. implement `prd validate`
5. create `examples/document-basic`
6. build a minimal web viewer
7. expand to additional profiles

The first major milestone is:

> `examples/document-basic` validates successfully and opens in the viewer.

---

## Design rules

When contributing, preserve these rules:

* manifest-first architecture
* profile-based design
* viewer/format separation
* structured content over flattened presentation
* explicit extensions over hidden behavior
* portability as a core property
* simplicity in the foundation layer

Avoid turning PRD into either:

* a rigid static print-only format
* an undisciplined packaged web app

---

## Planned components

### `schemas/`

Canonical schema definitions for the PRD manifest and structured content models.

### `packages/prd-types`

Shared core types used across validator, viewer, CLI, and tooling.

### `packages/prd-validator`

Validation logic for manifests, entry paths, resources, and profile alignment.

### `packages/prd-packager`

Packaging logic for producing `.prd` ZIP archives from source package directories.

### `packages/prd-cli`

Command-line tooling such as:

```bash
prd validate <path>
```

Later commands may include packaging, inspection, and profile-aware utilities.

### `packages/prd-viewer-core`

Shared parsing, resolution, support-state, and rendering-model logic for PRD viewing.

### `apps/prd-viewer-web`

A minimal web viewer that proves the concept of PRD in actual use.

### `examples/`

Reference PRD packages used for validation, tests, demos, and viewer development.

---

## First target deliverables

The first useful deliverables for this repo are:

* `schemas/manifest.schema.json`
* `schemas/content.schema.json`
* `packages/prd-validator`
* `packages/prd-cli`
* `examples/document-basic`
* `apps/prd-viewer-web`

---

## Contribution expectations

Contributors should:

* make small, reviewable changes
* update docs when format behavior changes
* avoid inventing new canon terminology casually
* add tests for validator behavior
* keep naming consistent across schema, viewer, validator, and examples

Important directional decisions should be recorded in `docs/decisions/PRD_DECISIONS.md`.

---

## Long-term direction

Over time, PRD may support broader tooling and extension lanes such as:

* richer profile systems
* import/export pipelines
* annotations/comments
* broader signature trust infrastructure (optional explicit-key signing exists in the repository)
* protected/private content
* ownership/license metadata
* AI helper layers
* other extension-governed capabilities

Those should remain **disciplined extensions**, not core-foundation clutter.

---

## Status

Current phase: **foundation bootstrapping**

The project is establishing the minimum serious base needed for PRD to become a real format and ecosystem:

* clear manifest model
* predictable package shape
* validation
* examples
* viewer proof-of-concept

---

## Canonical reminder

PRD wins by being:

* portable
* structured
* profile-aware
* responsive
* extensible

It does **not** win by becoming a prettier PDF clone or a random packaged app mess.


### PRD Convert — published conversion subset

Convert a real Markdown source directly into a validated `.prd` archive with declared source and conversion-quality attachments:

```sh
npm install -g @eonhive/prd-cli@0.3.0
prd convert ./source.md --out ./converted.prd --json
```

The destination parent must exist. The converter refuses existing outputs and reports partial semantic fidelity. CLI `0.3.0` and converter `0.2.0` publish the bounded Markdown, HTML, CBZ, EPUB, DOCX and PDF paths described below. Only adaptive conversion is supported; PDF requires Node 22.13+ and its optional dependencies. Existing `prd import markdown` and image import workflows remain available. See the [architecture inventory and decision record](docs/architecture/PRD_CONVERT_PHASE_1.md), [developer API](packages/prd-converter/README.md), and [generated example](examples/conversion-markdown/README.md).


The next PRD Convert increment also accepts `node packages/prd-cli/dist/cli.js convert ./source.html --out ./converted-html.prd --json`. It reconstructs static UTF-8 HTML into canonical structured content through an optional HTML parser, retains original source as an inert attachment and reports omitted scripts, CSS, embedded content and other losses. See [HTML mapping and safety policy](docs/architecture/PRD_CONVERT_HTML.md) and [the real HTML example](examples/conversion-html/README.md). This ships in CLI `0.3.0` and converter `0.2.0`; the other supported Node and browser subsets are described below.
The destination parent must exist. The converter refuses existing outputs and reports partial semantic fidelity. Markdown conversion ships in CLI `0.3.0` and converter `0.2.0`, alongside the bounded HTML, CBZ, EPUB, DOCX and PDF adapters described below. The hosted local conversion workspace is available at `/convert/`. Existing `prd import markdown` and image import workflows remain available. See the [architecture inventory and decision record](docs/architecture/PRD_CONVERT_PHASE_1.md), [developer API](packages/prd-converter/README.md), and [generated example](examples/conversion-markdown/README.md).


HTML also supports the directory authoring workflow: `prd import html ./source.html --out ./my-document --json`, followed by existing validate/pack commands. This output includes structured content, local raster assets and a versioned import report, without copying raw HTML source. Markdown/image import output remains compatible. See [the directory example](examples/conversion-html/README.md#directory-import-demonstration) and [HTML report contract](docs/architecture/PRD_CONVERT_HTML.md#directory-workflow-and-shared-output-prd-042). CBZ, EPUB, DOCX and PDF conversion are available as described below; Convert Web now supports local Markdown as described below.

CBZ now uses the same converter: `prd convert ./sample-comic.cbz --out ./comic.prd --json`. Bounded raster ZIP pages become canonical comic panels with explicit order/metadata/accessibility warnings and default source retention. It reuses the existing archive reader, validator, packager and Viewer. See [CBZ policy and limits](docs/architecture/PRD_CONVERT_CBZ.md) and [the generated comic example](examples/conversion-cbz/README.md). Available in CLI `0.3.0` and converter `0.2.0`.

EPUB conversion also works through `prd convert ./book.epub --out ./book.prd --json`: bounded reflowable XML becomes spine-ordered chapter sections, mapped chapter links and declared raster assets. The optional XML parser loads only for EPUB. Source/report attachments remain available by default, and unsupported navigation/styles/metadata are reported. See [EPUB policy](docs/architecture/PRD_CONVERT_EPUB.md) and [the generated book example](examples/conversion-epub/README.md). Available in CLI `0.3.0` and converter `0.2.0`; DOCX support follows below.

DOCX conversion now works through `prd convert ./source.docx --out ./document.prd --json`. A bounded transitional Word body becomes canonical paragraphs/headings, simple lists/tables, bookmark links and declared raster assets, with original source and quality attachments. Unsupported Word layout/fields/notes/equations are reported. See [DOCX policy](docs/architecture/PRD_CONVERT_DOCX.md) and [the real Word example](examples/conversion-docx/README.md). Available in CLI `0.3.0` and converter `0.2.0`; PDF support follows below.

PDF conversion now works through `prd convert ./source.pdf --out ./pages.prd --json` with Node.js 22.13+ and optional PDF.js/native canvas support. Extracted lines become responsive paragraphs in page sections; textless pages become bounded PNGs without OCR. Reading order, omitted text-page illustrations and unsupported PDF behavior are reported. Exact source/report attachments remain available by default. See [PDF policy](docs/architecture/PRD_CONVERT_PDF.md) and [the real mixed-page example](examples/conversion-pdf/README.md). Available in CLI `0.3.0` and converter `0.2.0`; browser conversion has a separate supported subset.
CBZ now uses the same converter: `prd convert ./sample-comic.cbz --out ./comic.prd --json`. Bounded raster ZIP pages become canonical comic panels with explicit order/metadata/accessibility warnings and default source retention. It reuses the existing archive reader, validator, packager and Viewer. See [CBZ policy and limits](docs/architecture/PRD_CONVERT_CBZ.md) and [the generated comic example](examples/conversion-cbz/README.md). CBZ conversion ships in CLI `0.3.0` and converter `0.2.0`.

EPUB conversion also works through `prd convert ./book.epub --out ./book.prd --json`: bounded reflowable XML becomes spine-ordered chapter sections, mapped chapter links and declared raster assets. The optional XML parser loads only for EPUB. Source/report attachments remain available by default, and unsupported navigation/styles/metadata are reported. See [EPUB policy](docs/architecture/PRD_CONVERT_EPUB.md) and [the generated book example](examples/conversion-epub/README.md). EPUB conversion ships in CLI `0.3.0` and converter `0.2.0`; DOCX support follows below.

DOCX conversion now works through `prd convert ./source.docx --out ./document.prd --json`. A bounded transitional Word body becomes canonical paragraphs/headings, simple lists/tables, bookmark links and declared raster assets, with original source and quality attachments. Unsupported Word layout/fields/notes/equations are reported. See [DOCX policy](docs/architecture/PRD_CONVERT_DOCX.md) and [the real Word example](examples/conversion-docx/README.md). DOCX conversion ships in CLI `0.3.0` and converter `0.2.0`; PDF support follows below.

PDF conversion now works through `prd convert ./source.pdf --out ./pages.prd --json` with Node.js 22.13+ and optional PDF.js/native canvas support. Extracted lines become responsive paragraphs in page sections; textless pages become bounded PNGs without OCR. Reading order, omitted text-page illustrations and unsupported PDF behavior are reported. Exact source/report attachments remain available by default. See [PDF policy](docs/architecture/PRD_CONVERT_PDF.md) and [the real mixed-page example](examples/conversion-pdf/README.md). PDF conversion ships in CLI `0.3.0` and converter `0.2.0` with those optional dependencies and Node requirements. Browser conversion is described below.

PRD Convert Web now runs at `/convert/` in the existing app (or `<hosting-base>/convert/`). Select Markdown and its supporting images, convert entirely in a cancellable local worker, inspect actual quality warnings, download a valid PRD and preview that exact archive in the existing Viewer. Shared converter assembly and in-memory packager exports preserve Node/CLI/report behavior. See [browser execution/limits](docs/architecture/PRD_CONVERT_WEB.md) and [the real browser-generated example](examples/conversion-web/README.md). Browser HTML is now implemented under the continuation below; browser DOCX now reuses that pipeline with extracted Word text/PRD split preview and warnings (repository increment pending the next reviewed release); EPUB/PDF remain CLI-only. Production asset delivery is verified; live browser acceptance remains independently tracked.

Convert Web now also accepts static HTML through the existing HTML adapter and lazy optional parsing. Its workspace follows the owner's reference: source/drop area and selected files, a real options rail, then quality/assets/plain-source review and download/Viewer actions. This HTML increment shares the existing controls; browser CBZ is described below. See [browser HTML and UI policy](docs/architecture/PRD_CONVERT_WEB_HTML.md) and [the real HTML output](examples/conversion-web/html/README.md). The production assets are deployed and verified. Earlier root HTML interactions were checked locally; the remaining browser acceptance matrix stays open.

Convert Web also accepts bounded CBZ image archives through the existing adapter and archive reader. Automatic/Comic output, natural/reversed filename sequence, actual page counts and binary-source review share the same pipeline and Viewer handoff. No separate supporting files are needed for CBZ. See [browser CBZ policy](docs/architecture/PRD_CONVERT_WEB_CBZ.md) and [actual browser-entry example](examples/conversion-web/cbz/README.md). Browser limits remain 4 MiB compressed / 8 MiB member / 24 MiB expanded / 128 entries. Page sequence does not encode manga direction. The library is published and production asset delivery is verified; fresh CBZ browser acceptance remains pending at the owner's request.

CBZ conversion results now include a focused page-order review: move filenames earlier/later, reset the draft, then apply through the existing conversion/validation pipeline. Every imported page keeps its ID/assets; failed/cancelled repair keeps the previous package. The selected File/settings stay in the local session for reruns, including when the package omits source. Reload ends that session. See [repair boundary](docs/architecture/PRD_CONVERT_PAGE_REVIEW.md) and [actual reviewed output](examples/conversion-web/cbz-review/README.md). Live move/reset/apply/focus/download acceptance remains pending while browser automation is disabled.

**Review comic pages** now also accepts supplied plain-text descriptions in the existing canonical `alt` field. **Apply review** reruns conversion without changing image bytes or page identities; reports show actual supplied/filename-derived counts with accuracy unassessed. Unapplied order/text drafts remain in the local session across Viewer return and stay out of downloads until Apply succeeds. Reload or changing conversion inputs ends the review. See [description/draft policy](docs/architecture/PRD_CONVERT_COMIC_DESCRIPTIONS.md) and [actual described output](examples/conversion-web/comic-descriptions/README.md). No AI, OCR or general editor is required. Native CBZ selection was observed after browser access briefly returned; remaining live acceptance stopped when access became disabled again.

**Quality report** now shows diagnostic codes, conversion stages/source references and separate package-validator paths. Filter by category or search literal code/message/location text across the complete warning list; counts explain the 50-match display limit and the full JSON download remains unchanged. New results reset filters, while draft-only updates retain them. No report/format contract or conversion output changes. See [quality-review policy](docs/architecture/PRD_CONVERT_QUALITY_REVIEW.md). Fresh live filter/keyboard/theme/mobile/download acceptance remains pending while browser use is disabled.
