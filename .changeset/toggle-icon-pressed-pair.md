---
"@bolerish/ui": minor
---

Add ToggleIcon, which shows one of two icons from the pressed state of the Toggle or ToggleGroupItem around it: `icon` while off and `pressedIcon` while on, including when the control is disabled. CSS makes the choice from the button's `data-pressed` attribute, so consumers do not track the pressed state, and it works in Server Components and with `@phosphor-icons/react/ssr` icons, which do not read Phosphor's IconContext. Both icons are rendered, take the same place so the control keeps its size, and are hidden from assistive technology; the pressed state is still conveyed by the button's `aria-pressed`. Import it from @bolerish/ui/toggle-icon or the package root. Toggle and ToggleGroupItem now also carry a StyleX marker class; their props, markup roles and appearance are unchanged. Existing icons that already switch `weight` from controlled state keep working; no migration is required.
