# @bolerish/ui

## 2.3.0

### Minor Changes

- 511dd8e: Add `FloatingToolbar` with `FloatingToolbarButton`, `FloatingToolbarToggle`,
  `FloatingToolbarGroup` and `FloatingToolbarSeparator`: a toolbar fixed to the top or bottom of the viewport
  or of a positioned parent, with arrow-key navigation between its controls.

### Patch Changes

- @bolerish/tokens@2.3.0

## 2.2.1

### Patch Changes

- a528f83: Accordion panel content no longer changes the accordion's width when it opens.
  In a shrink-to-fit parent, the width now follows the triggers; set a width on the
  parent or the accordion for a wider layout. Content that cannot wrap, such as a
  wide table, needs its own horizontal scroll container.
- @bolerish/tokens@2.2.1

## 2.2.0

### Minor Changes

- b1d4649: Unify motion behind named roles. Every component now takes its duration, easing and reduced-motion behavior from one shared set of roles (feedback, press, travel, expand, popup, modal, loading) instead of choosing its own values, so components that do the same thing move the same way. Visible changes: popups and modals all grow from one start scale (0.96, previously 0.95 to 0.98) and popups leave in 80ms instead of 120ms; Button, Toggle, Pagination links and the Calendar month buttons scale to 0.97 while pressed; the Switch thumb, Tabs indicator and Checkbox and RadioGroup marks travel on a critically damped spring and the marks scale in rather than appearing at full size; Skeleton sweeps a highlight using only transform and keeps a slow fade under reduced motion where it was previously static.
  
  Add RollingNumber, which rolls each digit to its new value and exposes the full `Intl.NumberFormat` value to assistive technology. Import it from @bolerish/ui/rolling-number or the package root.
  
  Reduced motion keeps color feedback and drops scale and travel unless the end user sets `data-bolerish-motion="on"`. No migration is required. Skeleton renders a positioned, clipped wrapper, so overrides that rely on it being unpositioned need review.
  
  The keyboard focus ring now fades in and settles outward instead of appearing at once. Outline style cannot animate, so every focusable control lays the ring out as a transparent outline and focus changes only its color and offset. The Slider thumb now shows its focus ring for keyboard users; before, the ring never matched because focus lands on the thumb's hidden input.
  
  Add `slide` to Tabs. It defaults to `true`: one indicator moves from the old tab to the new one, for `segmented` as well as `underline`; before, `segmented` changed color in place. Pass `slide={false}` for the previous in-place change. The selected tab paints the selection itself until the indicator is measured, so server-rendered output still shows the selection.
- 7e71b3f: Add `arrow` to Link, which shows an arrow-up-right icon after the label. It does not change `target` or `rel`. The `inline` and `current` variants no longer draw an underline at rest: it fades in on hover instead of the previous opacity change, so links in running text are told apart by color alone until hovered. `plain` is unchanged. `Link.ExternalIcon` now draws the same arrow-up-right glyph (previously arrow-square-out), centered on the text rather than raised.
- 2cb8178: Make Dialog and Drawer `modal` mean what it says. Before, `modal={false}` and `"trap-focus"` still drew the backdrop and a full-screen viewport, so a click on the page only closed the dialog and never reached the page, and the three values looked the same. Now only `modal={true}` (the default) draws the dimmed backdrop and blocks the page; with `false` or `"trap-focus"` the page stays visible and clicks reach it. A Drawer's `overlay` defaults to `visible` when modal and to `none` otherwise; pass `overlay` to keep the old dimmed backdrop on a non-modal drawer.
- d1482f8: Add ToggleIcon, which shows one of two icons from the pressed state of the Toggle or ToggleGroupItem around it: `icon` while off and `pressedIcon` while on, including when the control is disabled. CSS makes the choice from the button's `data-pressed` attribute, so consumers do not track the pressed state, and it works in Server Components and with `@phosphor-icons/react/ssr` icons, which do not read Phosphor's IconContext. Both icons are rendered, take the same place so the control keeps its size, and are hidden from assistive technology; the pressed state is still conveyed by the button's `aria-pressed`. Import it from @bolerish/ui/toggle-icon or the package root. Toggle and ToggleGroupItem now also carry a StyleX marker class; their props, markup roles and appearance are unchanged. Existing icons that already switch `weight` from controlled state keep working; no migration is required.
- bf22d7f: Toggle and ToggleGroup now default to `variant="outline"`, so an unpressed control has a visible border. The borderless variant is now named `ghost`, matching Button; `default` still works as a deprecated alias of `ghost`, so pass `variant="ghost"` (or keep `variant="default"`) for the previous borderless look.
- 99f2bdb: Show the selected mark at the trailing edge of DropdownMenu checkbox and radio items (and so Menubar and ContextMenu), Select items and Combobox items, with the label at the leading edge. The mark sits in a fixed-size slot, so a row keeps its size when it is selected, and these items now use the same `space3` horizontal padding as plain menu items instead of reserving a leading gutter. `inset` on DropdownMenu items still works but no longer lines up with checkbox and radio items, which have no leading gutter now.
  
  Add `multiple` to Combobox. `Combobox` is now a function component that forwards every Root prop; with `multiple`, `ComboboxInput` shows the selected values as removable chips before the text field and the list stays open while picking. Name each chip's remove button with the new `removeLabel` prop on `ComboboxInput`. Chip labels come from string values or from an object's `label`.

### Patch Changes

- 2eb4abd: Require `@base-ui/react` 1.10.0 (was 1.9.0) and `@daypicker/react` 10.0.3 (was 10.0.1). Both are bug-fix releases, and no migration is needed. Base UI 1.10 makes these fixes to components this package wraps:
  
  - Dialog, AlertDialog and Drawer: Escape that reaches the document closes only the topmost layer. A trigger that reopens a popup during its exit animation stays its trigger. Dropped IME compositions no longer block dismissal. Rendered title and description ids are registered for `aria-labelledby` and `aria-describedby`.
  - Popover: the same reopen, IME and id fixes. Tab from a hover-opened trigger no longer stops on a focus guard. Focus that has already moved elsewhere is not pulled back when the popover closes.
  - NavigationMenu: the popup alone animates its size, and top-level menus inside popups work.
  - Modal popups keep focus inside when Tab is pressed faster than one frame.
  
  DatePicker and Calendar get the DayPicker 10.0.2 and 10.0.3 fixes. Focus is kept when a controlled month change replaces the focused day, `useLayoutEffect` no longer runs during server rendering, and dates near daylight saving transitions are calculated correctly.
- 1f5aab8: NavigationMenuLink now gets its height from the control size scale, so links inside `NavigationMenuContent` grow and shrink with the density setting like DropdownMenu items. Links keep a 36px minimum height at the default density and use the same horizontal padding as menu items.
- 341b1ae: Button `variant="secondary"` no longer draws a border, in both enabled and disabled states; use `outline` for a bordered button. Select and DatePicker triggers keep their focus ring and focus border while the popup is open, so a mouse user sees the same focused field a keyboard user does.
- 8ca9e34: ToggleGroup `variant="outline"` now shows its items as separate rounded segments inside the group border. Previously the pressed item drew its own inset line next to the group border, which looked like a double line, and it had a square edge on the inner side. The group keeps its border and surface and adds `space0_5` of inner padding and the same gap between items. Every item has the medium radius on all corners, and the pressed item is shown only by the `bgSelected` fill. The group grows by that padding and gap, 4px in height at default density. A `ToggleGroupItem` given `variant="outline"` no longer draws its own border, because the group draws the outline. The ghost and soft variants and the standalone Toggle are unchanged. No migration is required.
- Updated dependencies [ffb1113]
- Updated dependencies [8ca9e34]
  - @bolerish/tokens@2.2.0

## 2.1.2

### Patch Changes

- 73376b4: `Link` now sets its corner radius, visible on the focus outline, with `radiusVars.sm` instead of a literal `0.125rem`. The corner grows from 2px to 4px at the default root font size and follows themes that override `radiusVars.sm`. No API change or migration is required.
- @bolerish/tokens@2.1.2

## 2.1.1

### Patch Changes

- Support an optional `portalContainer` on DialogContent and SidebarProvider, and `mobileModal` on SidebarProvider for embedded mobile navigation. Existing applications retain body portals and modal behavior by default. Embedded consumers can provide a stable container ref inside a fixed-position containing block and use `mobileModal="trap-focus"` to retain keyboard containment without locking the surrounding document.
- @bolerish/tokens@2.1.1

## 2.1.0

### Minor Changes

- Add composable Sidebar navigation with independent desktop and mobile state, mobile Dialog, collapse modes and link rendering.

  Use 32px desktop menu rows, 16px icons and a 48px icon rail, with 44px mobile targets and distinct 28px submenu rows.

  The provider fills its parent height; consumers choose viewport sizing. Desktop collapse uses motion preferences, and menu content scrolls without a visible scrollbar.

  Support render composition on SidebarGroupLabel and custom or hidden CollapsibleTrigger indicators.

  Add SidebarGroupTrigger with a default rotating indicator and accessible collapsible content. SidebarGroup defaults to open so plain label/content groups remain visible, and supports controlled state and render composition.

### Patch Changes

- @bolerish/tokens@2.1.0

## 2.0.0

### Major Changes

- 0f3d2b0: CarouselContent now creates its viewport internally. Remove CarouselViewport wrappers and imports; place CarouselItem children directly inside CarouselContent. CarouselContent props and styles continue to target the moving slide track. CarouselViewport is no longer exported. Move any custom viewport styling to an app-owned wrapper as appropriate.

  Carousel controls now center using their rendered dimensions in horizontal and vertical layouts.

### Patch Changes

- 78dc2ec: Apply vertical padding and spacing at the Card root so content-only cards receive consistent insets. CardFooter now has a top border, rounded bottom corners and vertical padding; its previous flex alignment is removed. Consumers that need a footer action layout should supply their own layout styles.
- 9b0e2bf: Allow DropdownMenuRadioItem to render a custom selected indicator through its optional indicator prop. The default dot remains unchanged; no migration is required.
- 437265f: Open DatePicker calendars at the selected date’s month for controlled and uncontrolled values, including when reopening after selection. No API changes or migration are required.
- @bolerish/tokens@2.0.0

## 1.0.1

### Patch Changes

- b5c9d3d: Use the Phosphor SSR entry point for built-in icons to remove their React Context dependency. Built-in icons no longer inherit Phosphor IconContext defaults; pass icon properties explicitly for custom icons.
- @bolerish/tokens@1.0.1

## 1.0.0

### Major Changes

- 280dc06: Remove the public Surface API, both solid and glass modes, and Card material variants. Panels now use opaque semantic backgrounds. Dialog, AlertDialog and Drawer backdrops use a gray overlay with subtle blur independently of any surface setting; reduced transparency and forced colors disable that blur.

  Remove imports from `@bolerish/ui/surface`, root `surface`/`SurfaceOptions`/`SurfaceProps` imports, `surface.props()` calls, `data-bolerish-surface` attributes and saved surface mode settings. Remove `variant="default"` and `variant="translucent"` from Card. Keep semantic background roles such as `bgSurface`; they continue to support app composition and theming.

  The earlier Liquid API and its refraction assets are also removed. Remove `@bolerish/ui/liquid` imports and liquid data attributes; use ordinary opaque components with app-owned backgrounds.

### Patch Changes

- 41f6ac3: Use a compact caret icon for CollapsibleTrigger and add vertical padding to CollapsibleContent. Existing props remain compatible; layouts that add content padding can adjust it through the existing styling props.
- 3a14f52: Give DrawerContent default panel padding and scrolling in every direction without doubling DrawerHeader or DrawerFooter insets. Its styling props still target the inner content. Custom layouts that previously added their own padding can override or remove the default through the existing styling props.

  Keep Calendar range interiors visible with the semantic selected background during hover and keyboard focus, while retaining stronger range endpoints.
- f2a9ba4: Refine control, content, popup and selection shapes and spacing. Improve task-title line height and active form boundaries while preserving props and keyboard interactions. Review fixed-size layouts; no prop migration is required.
- 89a32bc: Replace the Snackbar dot with a distinct bell, check, warning, error or information icon for each tone. Icons remain decorative so message text is announced once. Existing props remain compatible and require no migration.
- 5a7219d: Give destructive buttons a soft red background with bright red text, a transparent border, and stronger red background layers on hover and press. Disabled and keyboard focus behavior are preserved.
- 05fcfaf: Include a package README linking to official documentation and the existing agent workflow, with installed-version and declaration precedence guidance. No API changes or migration are required.
- Updated dependencies [547ee4a]
- Updated dependencies [f2a9ba4]
- Updated dependencies [05b0ed6]
- Updated dependencies [5a7219d]
- Updated dependencies [09caebb]
  - @bolerish/tokens@1.0.0

## 0.18.1

### Patch Changes

- 4861414: Keep Liquid Drawer surfaces from sampling their own dark backdrop. Visible overlays now dim only the area outside the Drawer while preserving outside-click dismissal, keyboard recovery and all four directions. Transparent/absent overlays, Solid mode, reduced transparency and forced-color fallbacks retain their behavior. No API migration is required.
- 5b19216: Refine Liquid surfaces with restrained stationary directional sheen, quieter structural edges and close contact shadows. Increase neutral tint to reduce background-text interference, and soften sheen on small controls. Text, geometry, focus/error states and browser-specific refraction fallbacks retain their existing behavior. No API migration is required.
- 0b7d330: Keep Liquid blur, tint and reflections visible in Safari and Firefox when SVG backdrop reference filters cannot render. CSS engine-feature gates select a brightness identity filter for those engines instead of the SVG reference; these gates are a compatibility fallback, not a direct SVG-rendering capability test. Chromium retains its SVG refraction enhancement.

  Support prefixed WebKit backdrop filtering across shared surfaces and Drawer dimming. Solid mode, reduced-transparency preferences and forced colors retain their opaque fallbacks. No API migration is required; browsers without color mixing still use opaque surfaces.
- 5d2a266: Keep Liquid Dialog and AlertDialog panels from sampling their own dimmed backdrop, matching Drawer. Share modal dimming so only the last mounted modal paints the outside scrim, including during closing transitions. Solid mode, reduced transparency, forced colors and browsers without the required CSS support retain the existing backdrop path. No API migration is required.

  Nested Liquid modals keep the outside dimming steady during entry and exit. Their transform motion remains; panel opacity stays stable while it owns the scrim.
- @bolerish/tokens@0.18.1

## 0.18.0

### Minor Changes

- Add Snackbar as the canonical compact notification, with open/defaultOpen/onOpenChange and duration (3000ms by default; 0 disables auto-dismiss). StatusPill remains a deprecated compatibility wrapper with persistent inline defaults; migrate visible to open and pass onOpenChange for controlled auto-dismiss.

  Add a calendar icon to DatePicker and match the calendar popup to its trigger width within viewport constraints. Calendar keeps its normal default width but can shrink to fit.

  Add Carousel orientation and controlsPlacement props. Vertical carousels use up/down arrows and require a defined height; orientation takes precedence over options.axis. Previous/Next continue to accept Button variants, including ghost for arrow-only controls. Existing horizontal defaults remain unchanged.

  Reduce Tooltip hover delay from the upstream 600ms default to 150ms. Provider and trigger delay overrides remain supported, with the trigger taking precedence.

  Snackbar supports semantic tones, visibility fades and a decorative color echo, with reduced-motion support. Position accepts all six top/bottom and left/center/right placements: default bottom-center, 24px desktop and 16px small-screen gaps plus safe-area insets. Small screens center horizontally; offset overrides the gap (numbers use px). Use position={null} for inline layout. Positioned notifications do not move focus.

  Apply the OTP input surface to InputOTPGroup instead of the outer InputOTP layout container. Backgrounds now stop at the actual digit group and do not fill unused row space or separators. Slots share the group's background; input behavior, borders and focus indicators are unchanged. Custom compositions should wrap slots in InputOTPGroup to receive the default surface.
  Separate decorative liquid-surface borders from optical reflections. Card and floating-surface edges retain their width and geometry but use a lighter structural outline, with a restrained upper highlight and lower shadow instead of two bright rims. Solid surfaces, semantic focus/error/selection borders, forced colors, reduced transparency and unsupported-filter fallbacks retain their boundaries. Dark liquid panels use a denser tint to preserve secondary-text contrast. No migration is required.

  Reduce liquid blur and tint opacity to preserve background detail, including a subtle inner reflection on Liquid itself. Existing surface APIs remain compatible.
  Fill the complete rectangular Menubar trigger area on hover and while open, including its corners. The enclosing menubar retains its rounded frame; keyboard focus and disabled behavior are unchanged.
  Use the same fast 120ms transition for small trigger-driven popups: Tooltip, HoverCard, Popover, Select, Combobox and DropdownMenu. HoverCard now shares Tooltip's 150ms default hover delay; explicit delay overrides are preserved. Click-triggered controls continue to open immediately and reduced-motion preferences remain respected.
  Render the segmented Tabs selection directly on the active trigger so its initial appearance does not depend on client-side indicator measurements. Selection, keyboard behavior and props remain unchanged. The segmented indicator no longer animates between triggers.
  Keep standalone Toggle borders on the same outer edge when pressed. Remove group-only inset selection borders and decorative wrappers; soft toggles use their own subtle background. All variants render a single button again, preserving refs and styling targets. ToggleGroup framing remains unchanged.

  Soft Toggle selection uses the same interactionSelected background as ToggleGroupItem. Standalone Toggle remains a single button in every variant, with no new wrapper or migration.

  Raise the light Liquid panel tint to 52% so supporting text retains WCAG AA contrast over colored backing surfaces. Existing surface APIs remain unchanged.

### Patch Changes

- @bolerish/tokens@0.18.0

## 0.17.0

### Minor Changes

- 85aca70: Select the built-in light or dark theme with `data-bolerish-theme="light"` or
  `data-bolerish-theme="dark"` on `html` after loading the package CSS. The attribute
  applies color and shadow tokens, document colors and font, and `color-scheme`
  without importing JavaScript or configuring a StyleX compiler.

  Compiled StyleX themes on the same element take precedence over the attribute's
  built-in token values. Precompiled variable definitions now use StyleX's variable
  layer so consumer themes can override them. Existing `themeClassNames` imports remain supported; no
  migration is required. Apps can switch the attribute instead of replacing theme
  classes, preserving unrelated document classes.

### Patch Changes

- @bolerish/tokens@0.17.0

## 0.16.0

### Minor Changes

- f18d2da: Add `Liquid` and `LiquidProps` through the root and `@bolerish/ui/liquid` entry points.
  In Liquid mode, the component refracts an explicitly supplied decorative
  `background` while foreground children remain sharp and interactive. It does not
  capture the page or require a new runtime dependency. Solid mode, reduced
  transparency and forced colors retain an opaque surface. Large surfaces and
  unsupported canvas environments keep the material without refraction.

  The unreleased Glass name and subpath are replaced by Liquid without aliases.
  For existing components, the global surface setting is sufficient: a packaged
  SVG adds gentle live-backdrop refraction in Chromium while Safari and Firefox
  retain blur. No Provider, per-component wrapper or runtime registration is
  needed. The shared map is fixed and stretched rather than fitted per element.
  CSS bundlers must retain or emit the referenced SVG asset; Solid and accessibility
  fallbacks disable the filter.
- 5827df0: Add `surface.props({ mode: "solid" | "liquid" })` through the root and
  `@bolerish/ui/surface` entry points. It returns only `data-bolerish-surface`,
  preserving independently composed `className` and `style` props. Apply it to
  `html` to include portaled surfaces; existing data attributes remain supported.
  The helper requires no Provider, wrapper or consumer StyleX compiler and does
  not capture page content. Unsupported modes throw `TypeError`.

### Patch Changes

- 9bb676b: Make Liquid panels, controls and floating surfaces more transparent, with less
  blur, no inset reflections or gloss, and shallower floating shadows. Liquid also
  uses a more transparent fill without an inset highlight. Existing components inherit the adjustment
  through `data-bolerish-surface="liquid"`; no component API changes are required.
  Solid surfaces and reduced-transparency and forced-colors fallbacks retain their
  existing behavior. Review text contrast when using custom backgrounds.

  Use the same more transparent, lower-blur material across portaled popovers,
  menus, selection lists, tooltips, hover cards, date pickers and notifications,
  as well as modal surfaces. Foreground content keeps its full opacity.
- @bolerish/tokens@0.16.0

## 0.15.0

### Minor Changes

- e8196f2: Require `aria-label` or `aria-labelledby` when Button size is `icon`, including through InputGroupButton. Add one of these names to existing icon-only callers; regular text button sizes are unchanged.

  Check the built-in Toast icon mapping exhaustively while preserving custom type strings. Unknown types, including inherited object-property names, render their text without a status icon.
- afca7c0: Add Input variants `none` and `underline`. Both retain the normal field sizing and
  text styles. `none` removes the resting border and fill while preserving visible
  keyboard focus and an error outline. `underline` limits the border and focused
  emphasis to the bottom edge, including a thicker-line fallback in forced colors.
  The default `outline` and typography-inheriting `inline` remain available.
- e8196f2: Refine Liquid surfaces with a bright edge, inner reflection and role-specific transparency while preserving the existing DOM and solid accessibility fallbacks.

  Keep notifications open when Escape belongs to an editing field. Unhandled Escape elsewhere still dismisses the newest notification. Add `Toaster.closeLabel` and `ComboboxInput.triggerLabel` for localized accessible names.

  Keep keyboard-highlighted options visible in forced-color modes across Select, Combobox and menus. Passing `null` to ComboboxInput addons now removes them; omit an addon to retain its default.

### Patch Changes

- e8196f2: Raise the Base UI minimum to 1.9 for valid Menubar portal ownership. Forward Slider accessible names to its native inputs and retain visible Calendar day numerals in accessible names. Default examples include explicit field/slot labels and matching Tabs panels; automated WCAG checks exercise resting and opened states.
- 16cb516: Reduce the default circular CarouselPrevious and CarouselNext buttons to 1.5rem
  (24px at the default root size), retaining their icon size, accessible names and
  vertical centering. Other icon buttons and carousel navigation behavior are unchanged.
- Keep Calendar months within narrow containers and let Pagination controls wrap
  without shrinking their labels or overflowing. Let Select and Combobox lists
  scroll within the popup's available height instead of clipping their final items.
  Keep dropdown menus and popovers within the available viewport height with
  scrollable content.
  Existing props remain unchanged.
- @bolerish/tokens@0.15.0

## 0.14.0

### Minor Changes

- 8101da7: Select a shared surface treatment with `data-bolerish-surface="solid"` or
  `"liquid"` on `html` or a containing element. Panels, resting controls and
  floating surfaces use role-specific transparency, blur and highlights while
  component variants and semantic state colors remain independent. Apply the
  attribute to `html` for portaled content; a nested `solid` scope can opt out.

  Omitting the attribute preserves the existing appearance, including
  `Card variant="translucent"`. Reduced transparency, forced colors and browsers
  without the required CSS features retain solid fallbacks.
- 25bf1ce: Rename ContentRow to Item throughout the public API. Import from
  `@bolerish/ui/item` and use `Item`, `ItemGroup`, `ItemMedia`, `ItemContent`,
  `ItemTitle`, `ItemDescription`, `ItemActions` and the corresponding Item types.
  The former `content-row` entry point and all ContentRow exports are removed;
  no compatibility aliases remain. Layout and interaction behavior are unchanged.

### Patch Changes

- @bolerish/tokens@0.14.0

## 0.13.0

### Minor Changes

- 67a2652: Replace Button's `icon-xs`, `icon-sm`, `icon-md`, `icon-lg`, and `icon-xl`
  sizes with `size="icon"`. Migrate every removed size to `icon`, which uses
  36px square controls at the default density. Keep visual choices such as
  `variant="ghost"` separate from size. Built-in Carousel controls also use this
  size and remain vertically centered.

  Add `gradient.props({ colors: [accent, glow] }, ...styles)` and the
  `GradientOptions` and `GradientProps` types, available from both `@bolerish/ui`
  and `@bolerish/ui/gradient`. Spread the result onto an existing element, including
  `body`, without introducing a wrapper. The first color supplies the upper-left
  accent and the second the upper-right glow; the background fades into the current
  canvas color. Consumer StyleX styles are composed last, preserving their dynamic
  variables. Supply exactly two non-empty CSS color strings. Reduced transparency,
  forced colors and browsers without the required color mixing use a solid
  background. No image color extraction or automatic text contrast is provided.

  Remove extra Calendar cell padding and inline baseline space so week rows keep
  the intended height. Soften DropdownMenu separators to match the shared default
  separator color. Joined ButtonGroup, ToggleGroup and Input OTP borders now
  derive their overlap from the stroke token instead of a fixed negative pixel.

  Keep existing exported JavaScript, CSS and declaration files available while
  rebuilding the package, reducing intermittent missing-import failures in running
  development servers. Tests remain excluded from the published build.

  Use the installed `@bolerish/ui` package and its compiled CSS for component
  updates. The source-copy CLI, registry and JSON schema have been removed from
  the repository's distribution workflow. Existing copied files remain yours to
  maintain; migrate component imports to `@bolerish/ui` and load the package
  stylesheet to receive updates. Set runtime density, unit, font and motion
  preferences on the application root. Basic precompiled usage does not require a
  StyleX compiler; custom StyleX extensions still do.

### Patch Changes

- Updated dependencies [67a2652]
- Updated dependencies
  - @bolerish/tokens@0.13.0
