# State

Distinguishing availability from persistent selection helps people tell what they can do from what they have already chosen. Treat momentary input response, selection, and request outcomes as separate information.

## Selection guidelines

| Situation                            | Recommended choice                                                        | Code                                                    |
| ------------------------------------ | ------------------------------------------------------------------------- | ------------------------------------------------------- |
| Pointer enters the control           | `interactionHover`; `interactionSolidHover` for filled action buttons     | `backgroundColor: colorVars.interactionHover`           |
| While pressing the control           | `interactionPressed`; `interactionSolidPressed` for filled action buttons | `backgroundColor: colorVars.interactionPressed`         |
| Show the current keyboard position   | `strokeFocus` with a focus outline                                        | `outlineColor: colorVars.strokeFocus`                   |
| Keep a selected item identifiable    | `bgSelected` with a selection indicator                                   | `backgroundColor: colorVars.bgSelected`                 |
| The control is currently unavailable | `fgDisabled` with the control’s `disabled` attribute                      | `color: colorVars.fgDisabled`                           |
| Waiting for a request                | Status text and `Spinner`                                                 | `<Spinner />`                                           |
| An input value needs correction      | `FieldError` and an explanation beside the input                          | `<FieldError>Enter a valid email address.</FieldError>` |

Use `interactionPressed` only while pressing. Use `bgSelected` for flat selection and `interactionSelected` for a raised selection within a group. Combining them makes selection and input feedback hard to distinguish.

### Implementation

- Prefer semantic props such as `disabled`, `checked` and `aria-invalid`. A visually disabled control must not stay clickable.
- Set `outlineStyle`, `outlineWidth` and `outlineOffset` with the focus color.
- Connect selection to `checked` or `aria-pressed`, and pending regions to `aria-busy`.
- For input errors, set `aria-invalid` and link the description through `aria-describedby`.
- While loading, prevent duplicate submission and say what is happening.

> Check default, hover, pressed, focused and disabled states in both themes, including selection with focus. Explain nearby why a control is unavailable when that matters.

### State and outcome colors

`interaction*` tokens express hover, press, selection, and availability. Layer translucent colors over the existing surface; use `interactionSolid*` on filled action backgrounds.

`bgFeedback*`, `fgFeedback*`, and `strokeFeedback*` express the background, content, and border for information, success, warning, and error. Keep pointer state separate from the outcome of a task.

## Examples

### Apply state styles

Start with `Button` for an action and `Toggle` for persistent selection. The example shows how CSS properties connect to state when building a new control. Hover over **Pin project**, press, and release. The selected background, border, and check mark remain while the pressed layer disappears. Tab to the control to add focus without losing selection.

> Hover and pressed colors are translucent layers. This example combines selection and pointer layers over `bgSubtle`, with a border and check mark to distinguish selection. Use `interactionSolidHover` and `interactionSolidPressed` over a filled primary-action background. Color alone does not provide HTML state or behavior.

## Role composition contracts

Choose tokens by role, not by a preferred color. Selection and drop targets are distinct roles
even when their values match. The existing `interactionSelected` name and values remain supported.

| Role                            | Background            | Content and boundary                                  | Additional cue                                              |
| ------------------------------- | --------------------- | ----------------------------------------------------- | ----------------------------------------------------------- |
| Content                         | `bgSurface`           | `fgPrimary`, optional `strokeDefault`                 | Content structure and heading                               |
| Quiet group                     | `bgSubtle`            | `fgPrimary` / `fgSecondary`, optional `strokeDefault` | Group label; no selection meaning                           |
| Floating popup                  | `bgRaised`            | `fgPrimary`, `strokeDefault`                          | `shadowVars.floating`; component owns positioning and focus |
| Flat selection                  | `bgSelected`          | `fgPrimary`, optional `strokeStrong`                  | Check or selection boundary and semantic selection state    |
| Raised selection within a group | `interactionSelected` | `fgPrimary`, `shadowVars.subtle`                      | Place inside a `bgSubtle` container                         |
| Drop receiving area             | `bgDropTarget`        | `fgPrimary`, `strokeDropIndicator` boundary           | Describe the result, such as “Move into this folder”        |
| Exact insertion position        | None                  | `strokeDropIndicator`, `sizeVars.focusRing` thickness | Line and “Move before this item” label                      |

- Segmented Tabs and soft Toggle Groups share the selection surface. Tabs switch panels and Toggle Groups choose values, so keep their semantics and keyboard behavior.
- Segmented Tabs add a subtle `strokeDefault` inset edge and shadow. Soft Toggle Groups use the selected background.
- Default and soft Toggles use `bgSelected` without a border. Only the outline Toggle keeps a selection boundary.
- Primary buttons use `bgActionPrimaryHover` on hover.

### Overlapping states

1. Keep the selected background and indicator through hover, press and returning focus. A pressed color disappears on release, so it cannot show the choice.
2. Add hover and press as translucent layers over the background. Press wins over hover.
3. Draw focus as a separate outline. It does not remove an error border or selection indicator.
4. Invalid fields keep the error boundary while focused. Active fields use `strokeControl`, disabled fields `strokeDefault`.
5. Disabled controls block input and hover/press feedback but keep the stored selection. Use `fgDisabled` without also lowering opacity.
6. A forbidden drop removes receiving highlights and insertion lines. Show a prohibition cue and explanation, and reject the operation in the app.

Color and shape never replace HTML state or an accessible error description.

### Drag states

- Keep the source slot and name, with a dashed `strokeDefault` boundary and a “Moving” label.
- Show a receiving target as an area and an insertion position as a line. Do not mark every eligible target.
- Do not reuse the keyboard focus ring for the source.
- The app owns eligibility, ordering and persistence. Offer buttons or menus for keyboard and touch users.
- Clear temporary indicators on cancel and completion.

The example below moves real items and offers “Move before” buttons. It ignores external files and drags
from outside the list, and dropping on the source changes nothing.
