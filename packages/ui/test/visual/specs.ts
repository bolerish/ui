import type { VisualSpec } from "./expand.ts";

export const specs = [
  {
    name: "button",
    base: { children: "Save", "aria-label": "Save" },
    layout: { size: ["md", "sm", "lg", "icon"], shape: ["default", "square", "circle"] },
    appearance: {
      variant: ["primary", "secondary", "outline", "ghost", "destructive"],
      disabled: [false, true],
    },
  },
  {
    name: "toggle",
    base: { children: "Bold" },
    layout: { size: ["md", "sm", "lg"] },
    appearance: {
      variant: ["outline", "ghost", "soft"],
      pressed: [false, true],
      disabled: [false, true],
    },
  },
  {
    name: "switch",
    base: { "aria-label": "Notifications" },
    layout: { size: ["md", "sm"] },
    appearance: { checked: [false, true], disabled: [false, true] },
  },
] as const satisfies readonly VisualSpec[];
