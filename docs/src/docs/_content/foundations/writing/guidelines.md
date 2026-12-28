# Writing

Specific wording helps people predict an action's result and find a next step when something goes wrong.

## Writing guidelines

- Lead with confirmed facts. Describe the user's task, not internal error names. Do not blame or overstate.
- Label buttons specifically, such as “Save,” “Send invitation” and “Delete project,” not “Confirm.”
- Use one term for the same action and target in headings, buttons and notifications. Align accessible names with visible labels.
- Keep input names in labels and use placeholders for examples.
- Follow the product's formality. Short button labels and full-sentence descriptions can coexist.
- Keep essential conditions when shortening text.
- Report only what is known. Do not guess a connection problem, missing permission or user mistake.
- Keep consequences explicit. A friendly voice or a long apology must not soften a failure or delay the next step.
- Make actions distinguishable from their labels alone.

## Message structure

| Situation           | Include                                | Example                                                            |
| ------------------- | -------------------------------------- | ------------------------------------------------------------------ |
| Routine guidance    | A condition or next step               | “Enter the email address to invite.”                               |
| Completion          | What actually finished                 | “Changes saved.”                                                   |
| Error               | What failed and an available next step | “Could not save. Try again.”                                       |
| Empty state         | What is missing and how to start       | “No projects yet. Create one to get started.”                      |
| Irreversible action | The target, recovery limits and action | “This deletes the project and its files. They cannot be restored.” |

Include a cause only when it is known. Do not promise retry or recovery that is unavailable.

## Examples

| Before                              | After                             | Rationale                                     |
| ----------------------------------- | --------------------------------- | --------------------------------------------- |
| “You entered an invalid value.”     | “Include @ in the email address.” | Gives a correction instead of assigning blame |
| “Are you sure you want to proceed?” | “Delete this project?”            | Names the decision and target                 |
| “Everything worked perfectly!”      | “File uploaded.”                  | Reports only the confirmed result             |
