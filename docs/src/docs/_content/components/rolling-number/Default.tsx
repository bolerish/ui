import { spacingVars } from "@bolerish/tokens/semantic.stylex";
import { Button } from "@bolerish/ui/button";
import { RollingNumber } from "@bolerish/ui/rolling-number";
import * as stylex from "@stylexjs/stylex";
import { useState } from "react";

const styles = stylex.create({
  row: {
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
    gap: spacingVars.space3,
  },
});

export default function Default() {
  /* @example-start */
  const [count, setCount] = useState(1280);
  /* @example-end */

  return (
    <div {...stylex.props(styles.row)}>
      {/* @example-start */}
      <RollingNumber value={count} format={{ style: "currency", currency: "USD" }} />
      <Button variant="outline" onClick={() => setCount((value) => value + 120)}>
        Add 120
      </Button>
      <Button variant="outline" onClick={() => setCount((value) => Math.max(0, value - 340))}>
        Subtract 340
      </Button>
      {/* @example-end */}
    </div>
  );
}
