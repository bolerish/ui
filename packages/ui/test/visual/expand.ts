export type Value = string | number | boolean;
export type Cases = Readonly<Record<string, readonly Value[]>>;

export type VisualSpec = {
  name: string;
  base: Readonly<Record<string, unknown>>;
  layout: Cases;
  appearance: Cases;
};

export const themes = ["light", "dark"] as const;
export const states = ["rest", "hover", "focus-visible", "active"] as const;

export type Theme = (typeof themes)[number];
export type State = (typeof states)[number];
export type Concern = "layout" | "appearance";

export type Sheet = {
  id: string;
  spec: string;
  concern: Concern;
  theme: Theme;
  state: State;
  cases: { label: string; props: Record<string, unknown> }[];
};

/**
 * Turns a declaration into screenshot sheets. Props are multiplied only within their concern.
 * The first value of every prop is its default, held fixed while the other concern varies.
 * Geometry does not depend on theme or interaction state, so layout gets one light, resting sheet.
 */
export function expand(spec: VisualSpec): Sheet[] {
  validate(spec);
  const layoutCases = combine(spec.layout).map((varied) =>
    toCase(spec, varied, defaults(spec.appearance)),
  );
  const appearanceCases = combine(spec.appearance).map((varied) =>
    toCase(spec, varied, defaults(spec.layout)),
  );
  return [
    {
      id: `${spec.name}-layout`,
      spec: spec.name,
      concern: "layout",
      theme: "light",
      state: "rest",
      cases: layoutCases,
    },
    ...themes.flatMap((theme) =>
      states.map((state): Sheet => ({
        id: `${spec.name}-appearance-${theme}-${state}`,
        spec: spec.name,
        concern: "appearance",
        theme,
        state,
        cases: appearanceCases,
      })),
    ),
  ];
}

export function measureReduction(spec: VisualSpec): { naive: number; split: number } {
  const naive =
    countCombinations(spec.layout) *
    countCombinations(spec.appearance) *
    themes.length *
    states.length;
  const split = expand(spec).reduce((total, sheet) => total + sheet.cases.length, 0);
  return { naive, split };
}

function validate(spec: VisualSpec) {
  for (const [prop, values] of [
    ...Object.entries(spec.layout),
    ...Object.entries(spec.appearance),
  ]) {
    if (values.length === 0) throw new Error(`${spec.name}: ${prop} declares no values`);
  }
  for (const prop of Object.keys(spec.layout)) {
    if (Object.hasOwn(spec.appearance, prop))
      throw new Error(`${spec.name}: ${prop} is declared in both layout and appearance`);
  }
}

function combine(cases: Cases): Record<string, Value>[] {
  return Object.entries(cases).reduce<Record<string, Value>[]>(
    (combinations, [prop, values]) =>
      combinations.flatMap((combination) =>
        values.map((value) => ({ ...combination, [prop]: value })),
      ),
    [{}],
  );
}

function defaults(cases: Cases): Record<string, Value> {
  return Object.fromEntries(Object.entries(cases).map(([prop, values]) => [prop, values[0]]));
}

function toCase(spec: VisualSpec, varied: Record<string, Value>, fixed: Record<string, Value>) {
  return {
    label: Object.entries(varied)
      .map(([prop, value]) => `${prop}=${value}`)
      .join(" "),
    props: { ...spec.base, ...fixed, ...varied },
  };
}

function countCombinations(cases: Cases) {
  return Object.values(cases).reduce((total, values) => total * values.length, 1);
}
