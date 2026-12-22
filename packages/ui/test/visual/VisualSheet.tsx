import { colorVars, spacingVars, typo } from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";
import { useEffect, useState } from "react";
import type { ComponentType } from "react";

import { Button } from "../../dist/button.js";
import { Switch } from "../../dist/switch.js";
import { Toggle } from "../../dist/toggle.js";
import { expand } from "./expand.ts";
import { specs } from "./specs.ts";

type SpecName = (typeof specs)[number]["name"];

const components: Record<SpecName, ComponentType<Record<string, unknown>>> = {
  button: Button as ComponentType<Record<string, unknown>>,
  switch: Switch as ComponentType<Record<string, unknown>>,
  toggle: Toggle as ComponentType<Record<string, unknown>>,
};

const styles = stylex.create({
  sheet: {
    backgroundColor: colorVars.bgCanvas,
    display: "grid",
    gap: spacingVars.space4,
    padding: spacingVars.space4,
    width: "max-content",
  },
  cell: {
    alignItems: "flex-start",
    display: "flex",
    flexDirection: "column",
    gap: spacingVars.space2,
    minWidth: "10rem",
  },
  label: {
    color: colorVars.fgSecondary,
    fontSize: typo.fontSizeXs,
  },
});

export function VisualSheet({ id }: { id: string }) {
  const ready = useLoadedFonts();
  const sheet = specs.flatMap(expand).find((candidate) => candidate.id === id);
  if (!sheet) throw new Error(`Unknown visual sheet: ${id}`);
  const spec = specs.find((candidate) => candidate.name === sheet.spec)!;
  const Component = components[spec.name];
  const columns = Object.values(spec[sheet.concern]).at(-1)!.length;

  return (
    <div
      data-vrt-sheet={sheet.id}
      data-vrt-ready={ready ? "" : undefined}
      {...stylex.props(styles.sheet)}
      style={{ gridTemplateColumns: `repeat(${columns}, max-content)` }}
    >
      {sheet.cases.map(({ label, props }) => (
        <div key={label} {...stylex.props(styles.cell)}>
          <span {...stylex.props(styles.label)}>{label}</span>
          <Component {...props} data-vrt-target="" />
        </div>
      ))}
    </div>
  );
}

function useLoadedFonts() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/fonts/fonts.css";
    link.addEventListener("load", async () => {
      await Promise.allSettled([...document.fonts].map((face) => face.load()));
      await document.fonts.ready;
      setReady(true);
    });
    link.addEventListener("error", () => setReady(true));
    document.head.append(link);
  }, []);
  return ready;
}
