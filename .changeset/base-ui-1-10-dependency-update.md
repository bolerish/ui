---
"@bolerish/ui": patch
---

Require `@base-ui/react` 1.10.0 (was 1.9.0) and `@daypicker/react` 10.0.3 (was 10.0.1). Both are bug-fix releases, and no migration is needed. Base UI 1.10 makes these fixes to components this package wraps:

- Dialog, AlertDialog and Drawer: Escape that reaches the document closes only the topmost layer. A trigger that reopens a popup during its exit animation stays its trigger. Dropped IME compositions no longer block dismissal. Rendered title and description ids are registered for `aria-labelledby` and `aria-describedby`.
- Popover: the same reopen, IME and id fixes. Tab from a hover-opened trigger no longer stops on a focus guard. Focus that has already moved elsewhere is not pulled back when the popover closes.
- NavigationMenu: the popup alone animates its size, and top-level menus inside popups work.
- Modal popups keep focus inside when Tab is pressed faster than one frame.

DatePicker and Calendar get the DayPicker 10.0.2 and 10.0.3 fixes. Focus is kept when a controlled month change replaces the focused day, `useLayoutEffect` no longer runs during server rendering, and dates near daylight saving transitions are calculated correctly.
