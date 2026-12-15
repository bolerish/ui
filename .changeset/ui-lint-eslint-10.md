---
"@bolerish/ui-lint": patch
---

Accept ESLint 10 as a peer. The optional `eslint` peer range is now `^9.0.0 || ^10.0.0`, so ESLint 10 projects install without a peer warning. CI now runs the rules on ESLint 9.39.x and the latest ESLint 10.x, each with Oxlint 1.80.0 and the latest Oxlint 1.x. Oxlint's JS plugin API remains alpha. Rule behavior, presets and diagnostics are unchanged; no migration is needed.
