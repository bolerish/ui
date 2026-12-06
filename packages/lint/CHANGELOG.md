# @bolerish/lint

## 0.4.0

### Minor Changes

- 9ffd1fc: Add `bolerish-ui/radius-tokens`, which reports literal corner radii on `borderRadius` and the eight physical and logical corner longhands, such as `borderRadius: 8` or `borderTopLeftRadius: "6px"`, and names `radiusVars` instead. `0` (square corners), CSS-wide keywords, `var()` references and `radiusVars.*` values pass. The rule is included in `configs.recommended` as a warning and is available on its own as `configs.radius`, so projects using the recommended config will see new warnings. `@bolerish/lint/declarations` and the `foundations` metadata check the same properties, including four-value `border-radius` shorthands. To migrate, replace each literal with the matching `radiusVars` token, or set `bolerish-ui/radius-tokens` to `off` to keep the previous behavior.

## 0.3.0

### Minor Changes

- ef9c266: Add the dependency-free `@bolerish/lint/declarations` API for located color, typography and spacing diagnostics on parsed CSS declarations. Results distinguish static coverage, out-of-scope properties and unreviewed expressions or shorthands. Existing ESLint/Oxlint rules retain their behavior; CSS parsing and rendered validation remain the caller's responsibility. No migration is required.

### Patch Changes

- f3c1106: Update rule documentation links to follow the documentation source layout. Lint behavior and configuration are unchanged.

## 0.2.0

### Minor Changes

- e8196f2: Rename the package to `@bolerish/lint`. Install the new package and update
  ESLint imports, Oxlint `jsPlugins` specifiers and the `/foundations` metadata
  import. Rule names remain `bolerish-ui/*`, so existing severities and per-rule
  comment exceptions remain valid. The previous npm package is not an alias.

## 0.1.2

### Patch Changes

- Point Foundations rule documentation links to their documentation-owned source location.
  Simplify the package README and link the bilingual lint setup guide.
  The lint rules and diagnostics are unchanged.
- Publish the standalone Foundations ESLint/Oxlint plugin on npm. Install it as a development dependency; compiled rules require no TypeScript loader or runtime dependencies.

  Provide recommended warning rules and individual color, typography and spacing presets, with rule-specific comment exceptions. Document the tested ESLint/Oxlint versions, analysis boundaries and the development-only TypeScript 6 compatibility pin.

## 0.1.1

### Patch Changes

- 67a2652: Provide the private workspace preview of Foundations lint guidance with the
  `bolerish-ui/color-tokens`, `bolerish-ui/typography-tokens` and
  `bolerish-ui/spacing-tokens` rules. Inspect literal values in imported
  `stylex.create()` calls and JSX inline styles, including nested states and
  conditional branches. Diagnostics name the CSS property, recommend the matching
  token family and link to its Foundation guidance.

  Use the recommended preset or individual color, typography and spacing presets.
  Rules default to warnings and support individual overrides and standard line,
  next-line, region and file comment exceptions in ESLint and Oxlint. Resolve
  import aliases and shadowing, avoid reporting unrelated local data or another
  library's `create` calls, and safely skip unsupported TypeScript import-equals
  bindings.

  Ship compiled JavaScript and TypeScript declarations with no runtime dependencies,
  and expose shared rule metadata through `@bolerish/eslint-plugin-ui/foundations`.
  The supported Node baseline is 22; ESLint integration targets version 9 and TSX
  parsing remains the consuming project's responsibility. No autofix, Biome adapter
  or inference of semantic roles from arbitrary variable references is included.

  The package remains private and unpublished. Use a workspace dependency or a
  locally packed archive for evaluation; this change does not make it available
  for installation from the npm registry.

  Recognize component-relative `em` font sizes, margins and gaps, and positive
  unitless line heights without suppression comments. Keep reporting raw colors,
  fixed font dimensions, numeric layout spacing and negative numeric margins.

  Check shared UI `.ts` styles as well as `.tsx` components in the workspace.
  Accept relative margin and gap shorthands without suppressing fixed dimensions
  or unsupported component counts.
