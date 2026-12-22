# Visual regression

`specs.ts` declares, per component, the props that change its box geometry
(`layout`) and the props that change only its paint (`appearance`). `expand`
multiplies props within a concern, never across them. The first value of each
prop is its default and is held fixed while the other concern varies.

- Layout: one sheet, light theme, resting state.
- Appearance: one sheet per theme (light, dark) and state (rest, hover,
  focus-visible, active).

Each sheet is one screenshot of every case in a grid, so a failing file names
the component and the concern. Add a component by declaring its spec and
registering it in `VisualSheet.tsx`.

## Baselines

The committed baselines in `__snapshots__/` are generated only by the
`Visual baseline` workflow in `mcr.microsoft.com/playwright:v1.63.0-noble`.
Fonts, antialiasing and the browser build differ elsewhere, so a baseline from
a developer machine is never valid.

The required `verify` check runs the comparison as its `ui-visual` job when a
change can repaint a sheet. A component with a spec, a module it imports, the
theme, tokens, these files, the browser harness, the lockfile and the
verification workflows all qualify. A component without a spec does not, so
its pixels are not checked.

When `ui-visual` fails on an intended change:

1. Download the `visual-diff` artifact of the failed run and check each diff.
2. Add the `visual:update` label to the PR. The `Visual baseline` workflow
   uploads the full set as the `visual-baseline` artifact. The label does not
   rerun `verify`.
3. Replace the folder with the artifact and commit:
   `rm -rf packages/ui/test/visual/__snapshots__ && gh run download <run-id> -n visual-baseline -D packages/ui/test/visual/__snapshots__`
4. Push. The push reruns `verify`, and `ui-visual` must pass.
5. Remove the label.

CI renders the pull request merged into its base. A visual change that lands
on `main` therefore fails open pull requests until they regenerate the
baseline.

`pnpm --filter @bolerish/ui test:visual` runs locally for authoring. Outside CI
it reads and writes `packages/ui/.visual-local/`, which is ignored.

## Stabilization

The page uses the documentation site's local fonts and fails if any face is
not loaded or any request leaves the preview server. Date and `Math.random`
are frozen, transitions and animations are disabled, and the viewport, scale,
locale, time zone and reduced motion are fixed. Interaction states are forced
on every case with the Chrome DevTools Protocol, and the spec checks that each
target matched the state. The sheet is painted once, after its state is set.
Comparison is exact: no pixel may differ.

## Limits

Chromium only. Props that are not declared, such as Button `align` or
`xstyle`, are not covered. Combinations across concerns, for example a
disabled small circle Button, are not rendered. Open overlays, real pointer
and keyboard sequences, and motion are out of scope.
