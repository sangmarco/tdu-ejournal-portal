<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## TDU eJournal project instructions

Start every implementation session by reading [project context](docs/PROJECT_CONTEXT.md), [architecture](docs/ARCHITECTURE.md), [API evidence](docs/API_ENDPOINTS.md), and [UI requirements](docs/UI_UX_GUIDELINES.md). Check the actual branch, working tree, latest commits and code against these documents; they are not a substitute for inspection. Preserve local changes. Work on the feature branch, never merge into main without approval and passing checks.

OJS is the publication system of record. Use the configured public journal registry and public published issue/detail endpoints; never expose privileged upstream payloads, workflow URLs, keys or private records. Use the evidence in docs/OJS_API_CONTEXT.md. Do not invent missing metadata or treat test fixtures as a live integration pass.

Before implementation, read the installed Next.js documentation as instructed above. Run relevant unit tests, typecheck, lint, production build and live integration checks where possible. Keep commits focused. Never commit .env.local, private source materials or raw privileged JSON.
