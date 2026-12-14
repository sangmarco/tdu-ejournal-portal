# Public OJS projection contract

## v2 â€” Phase 1 PDF entitlement
`GET /{journal}/api/v1/publicPublications/articles/{positiveInteger}/pdf` performs a fresh anonymous entitlement check and returns `Cache-Control: no-store`.

Allowed response: `{ "contract":"public-publications-v2", "available":true, "viewerUrl":"â€¦/article/view/{article}/{galley}", "articleUrl":"â€¦/article/view/{article}" }`.

Missing, cross-journal, withdrawn/non-current, restricted/login-required, subscription/payment-only, remote, absent, or non-PDF galleys are indistinguishable `404 {"error":"Not available"}`. The endpoint never emits file IDs, paths, tokens, payment state, workflow fields, or raw file URLs. v1 issue list/detail remain unchanged.


## Browser gate
Playwright production PASS 8/8: live denial, BFF 404, synthetic allowed/recheck/viewer, stale denial VI/EN trên desktop và 375px. URL viewer có th? canonical-redirect thêm locale OJS nhung ph?i gi? dúng origin/journal/article/view path.
