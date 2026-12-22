import { spacingRoleVars, spacingVars } from "@bolerish/tokens/semantic.stylex";
import * as stylex from "@stylexjs/stylex";
import type { CSSProperties } from "react";

import { Stack } from "../../dist/stack.js";

const styles = stylex.create({ inset: { padding: spacingVars.space4 } });

const box: CSSProperties = { background: "gray", height: 20, width: 40 };
const tall: CSSProperties = { ...box, height: 60 };
const free: CSSProperties = { background: "gray", minHeight: 20, width: 40 };
const track: CSSProperties = { background: "gray", height: 20 };

function Boxes({ count, style = box }: { count: number; style?: CSSProperties }) {
  return Array.from({ length: count }, (_, index) => <span key={index} data-child style={style} />);
}

function Cross() {
  return (
    <>
      <span data-child style={tall} />
      <span data-child style={free} />
    </>
  );
}

export default function StackLayouts() {
  return (
    <main style={{ width: 600 }}>
      <span data-testid="space4" style={{ display: "block", width: spacingVars.space4 }} />
      <span data-testid="fieldGap" style={{ display: "block", width: spacingRoleVars.fieldGap }} />
      <Stack data-testid="default">
        <Boxes count={3} />
      </Stack>
      <Stack data-testid="row-gap" gap="space4">
        <Boxes count={3} />
      </Stack>
      <Stack data-testid="column" layout="column" gap="space4">
        <Boxes count={3} />
      </Stack>
      <Stack data-testid="column-role-gap" layout="column" gap="fieldGap">
        <Boxes count={2} />
      </Stack>
      <Stack data-testid="grid" layout="grid" columns={3} gap="space4">
        <Boxes count={4} style={track} />
      </Stack>
      <Stack data-testid="cross-default">
        <Cross />
      </Stack>
      {(["start", "center", "end", "stretch"] as const).map((align) => (
        <Stack key={align} data-testid={`align-${align}`} align={align}>
          <Cross />
        </Stack>
      ))}
      {(["start", "center", "end", "between"] as const).map((justify) => (
        <Stack key={justify} data-testid={`justify-${justify}`} justify={justify}>
          <Boxes count={2} />
        </Stack>
      ))}
      <Stack data-testid="wrap" wrap style={{ width: 100 }}>
        <Boxes count={3} />
      </Stack>
      <Stack data-testid="nowrap" style={{ width: 100 }}>
        <Boxes count={3} />
      </Stack>
      <Stack data-testid="xstyle" xstyle={styles.inset}>
        <Boxes count={1} />
      </Stack>
      <Stack
        data-testid="element"
        id="stack-element"
        className="consumer"
        ref={(node) => node?.setAttribute("data-ref", "attached")}
      />
    </main>
  );
}
