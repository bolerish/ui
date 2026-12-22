---
name: ui-doctor
description: Use when reviewing, auditing or debugging React interfaces that consume @bolerish/ui, such as a diff, a screen, or a report that something looks or behaves wrong. Diagnoses component choice, tokens, states, accessibility and responsive behavior against current docs and installed APIs, with evidence. Read-only unless asked to fix. Does not apply to UI that does not use @bolerish/ui.
---

# UI doctor

Find what is wrong with an interface that uses `@bolerish/ui`, and prove it. A finding that sounds right but has no evidence is worthless, so every one carries its source and how far it was verified. Diagnose only unless the user asks for fixes. When they do, apply the smallest fix per finding, then rerun the check that found it.

Source locations are in [source-map.md](references/source-map.md).

## Non-negotiables

- Do not activate on UI that does not use `@bolerish/ui`, and do not propose migrating it or imposing bolerish tokens.
- Judge against current sources: installed declarations, Foundations, component docs. A bundled snapshot loses to the installed version.
- Report what you checked and cleared, not only what you found. Name what you could not check.
- Never turn an empty `check_css` result, a clean lint run or a green type check into "the UI is correct". They do not cover semantic roles, contrast, layout or rendered behavior.
- Never invent a caller, prop, token or doc ID. A search that finds nothing is an answer.

## How sure are you

For each finding, get it as far down this list as is cheap, and say where it stopped.

1. You said so. Worthless alone.
2. You cited the line: a real `file:line`, the installed declaration, or the doc passage it violates.
3. You traced it: the bad state or input follows step by step from the code.
4. You ran it: lint, `check_css`, a test, or a script against the real component, and it failed loud.
5. You reproduced it in the rendered app: keyboard, focus, zoom, theme, motion, long text.

## Steps

1. **Scope.** Pin the surface: a diff, files, a route, or a reported symptom. Confirm it uses `@bolerish/ui`. Resolve installed versions and declarations.
2. **Run the mechanical checks first.** Types, the UI lint plugin, the consumer's lint, and `check_css` if connected (submit full CSS blocks as `css`, follow `nextOffset` until null, review every diagnostic and unreviewed area). They are the cheap rung 4. Treat variables, custom properties and shorthands as unproven token use.
3. **Read the contract.** The Foundations the surface touches, the component docs and an original example, and the installed props. Skip topics the surface does not touch.
4. **Inspect by area.** Cite each finding.
   - **Components.** Reinvented controls, unsupported props or variants, raw elements where a component exists.
   - **Styles.** Raw color, spacing, radius or type values, `xstyle` outside a control's placement contract, relationships between controls hard-coded in internals, duplicated component behavior, vague exception comments.
   - **State.** Immediate versus submitted choices mixed up, missing pending, failure, empty, invalid or disabled handling, input lost on failure, recovery actions the app does not implement.
   - **Accessibility.** Name, description and error wiring, keyboard operation, focus return, announcements, contrast on the real background.
   - **Resilience.** Long localized text, wrapping versus clipping, 200% zoom, narrow screens, light and dark, reduced motion.
   - **Copy.** Interface wording against the writing and voice guidance.
5. **Prove the few that matter.** Pick the one or two findings the verdict depends on and take them to rung 4 or 5. Open the app, drive the keyboard, resize, toggle the theme. Do not hand back a writeup you only reasoned about.
6. **Rank honestly.** Give each finding a real chance of mattering and a real cost. Keep confirmed findings apart from suspicions and from items you cleared.

## What to hand back

- **Verdict.** Ship, fix first, or unproven, in one line, with the finding it rests on.
- **Findings.** Most severe first. Each has: what breaks, `file:line`, the doc or declaration it contradicts, the rung it reached, and the smallest fix.
- **Cleared.** What you checked and why it is fine.
- **Unverified.** Environments, states, tools and preferences you did not exercise, and why.
- **Checks run.** Command or tool, scope, result. Mark each as live tool output, manual reading or rendered interaction.

**Reply:** the list above. Offer to apply the fixes. Do not apply them unasked.
