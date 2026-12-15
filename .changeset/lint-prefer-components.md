---
"@bolerish/ui-lint": minor
---

Add `bolerish-ui/prefer-components`, which reports raw JSX elements that `@bolerish/ui` already ships, such as `<button>`, `<input type="checkbox">` or `<h2>`, and names the component to import instead. The rule is included in `configs.recommended` as a warning and is available on its own as `configs.components`. Elements that carry their own styling (`style`, `className`, `class` or a spread of a call such as `{...stylex.props(styles.row)}`) are treated as deliberate composition and are not reported, so only unstyled raw elements are. It works in ESLint and Oxlint, has no autofix, and honors rule-specific disable comments.
