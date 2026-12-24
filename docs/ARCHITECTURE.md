# Architecture

## Current correction (2026-11-26)

The independent projection plugin is now implemented and deployed; older proposed/blocked wording below is historical. The local portal base-path omission was corrected in ignored configuration. Fresh live REST service returns 2 articles, but zero OAI-enriched articles: exact-URL hybrid acceptance remains pending. Projection malformed issue abc returns 500; nullable/malformed publishingMode defaults to OPEN and needs evidence-backed policy review. No entitlement or complete negative-visibility acceptance inferred.

## Target vs implemented

Target: modular monolith, Next.js server services and public frontend. JournalRegistry -> OjsRestClient -> IssueService -> ArticleService; OaiPmhClient -> MetadataMergeService; SearchService and bounded cache expose public DTOs. No separate microservices required now.
Implemented in REST commit ee8960f: src/lib/ojs/publicModel.ts and multiJournal.ts, app/api/ojs/[...path]/route.ts, journal directory, journal page, issue page. Configured registry replaces unavailable contexts discovery. Existing legacy client uses proxy and still has status=7 display adapter. As of 2026-11-26, oai.ts and metadataMerge.ts implement bounded namespace-aware OAI parsing and exact-URL enrichment (optional via environment); journalArticles wires this into public article/search pages. Cross-journal search and portal aggregation use bounded batches and failure isolation. Live end-to-end remains blocked by REST 401.

## Installed-source boundary and proposed evolution (2026-11-26)

The existing REST adapter contract is implemented but stock OJS 3.5.0.6 issue REST is authenticated: actual installed global PolicyAuthorizer invokes IssueController's missing-user-denying UserRolesRequiredPolicy before route-level has.user/context/roles. No configuration-only anonymous fix established. Public HTML and OAI are reachable but not equivalent JSON issue sources; OAI lacks explicit current-publication-status and issue/section ownership predicates. See API_ENDPOINTS and OJS_API_CONTEXT.

Proposed, not implemented/approved: an OJS GenericPlugin independent PKPBaseController at publicPublications, registered via APIHandler::endpoints::plugin and APIRouter::registerPluginApiControllers. GET-only published issue list/current/detail, bounded queries/responses, approved enabled publishing journals, restricted-site safeguards, explicit field allowlists and independently verified exact current published publication/context/issue/section relationships. Never reuse stock schema serialization or weaken IssueController; its extension routes inherit authentication. OJS remains source of truth; portal adapter change requires approval and live negative/positive tests. Start without shared caching until withdrawal/publication-switch invalidation is reviewed. Defer file/galley exposure until entitlement and URL checks are verified; canonical landing links are not free-PDF claims.

## Data flow (current adapter; live source blocked)

OJS /{journal}/api/v1/issues -> items/itemsMax -> published issue detail -> articles and sections -> exact current publication with status 3, submissionId and contextId matching -> public DTO. OAI /{journal}/oai?verb=ListRecords&metadataPrefix=oai_dc enriches missing abstract/keywords via verified identity, not title matching.
Use composite keys journal path + issue/submission/section ID; verify journal ownership on all detail requests. Keep locale and version metadata. Match REST and OAI canonical public URLs and validated identifiers; do not guess a slug from numeric ID. OAI alone must not resurrect unpublished or deleted records. Fetch only configured upstream paths, prohibit arbitrary URLs, sanitize HTML, avoid XML external entities and DTDs, bound response sizes, pagination and concurrency.
Public URLs must point to the approved browser-facing OJS base. Never expose workflow URLs or administrative data. No fake metadata, no automatic PDF links without verification. Current issue must be identified from verified upstream information, not inferred from newest publication.
Cache is currently fetch revalidation=60 in REST implementation; verify behavior and decide TTL after tests. Separate source errors from empty collections and isolate journal failures in aggregate search.

## Phase 1 PDF (2026-12-14)

Portal discovery g?i projection v2; n�t client g?i BFF no-store d? t�i ki?m tra, r?i m? URL OJS article/view d� x�c th?c origin/path. Kh�ng proxy PDF, kh�ng credential/cache.
