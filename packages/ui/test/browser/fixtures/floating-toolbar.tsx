import { useState } from "react";

import {
  FloatingToolbar,
  FloatingToolbarButton,
  FloatingToolbarGroup,
  FloatingToolbarSeparator,
  FloatingToolbarToggle,
} from "../../../dist/floating-toolbar.js";

export default function FloatingToolbarFixture() {
  const [shared, setShared] = useState(0);
  const side = new URLSearchParams(location.search).get("side") === "top" ? "top" : "bottom";
  return (
    <>
      <button>Before</button>
      <FloatingToolbar aria-label="Formatting" side={side}>
        <FloatingToolbarGroup aria-label="Style">
          <FloatingToolbarToggle aria-label="Bold">B</FloatingToolbarToggle>
          <FloatingToolbarToggle aria-label="Italic">I</FloatingToolbarToggle>
        </FloatingToolbarGroup>
        <FloatingToolbarSeparator />
        <FloatingToolbarButton disabled onClick={() => setShared((count) => count + 100)}>
          Delete
        </FloatingToolbarButton>
        <FloatingToolbarButton onClick={() => setShared((count) => count + 1)}>
          Share with the whole project team
        </FloatingToolbarButton>
      </FloatingToolbar>
      <button>After</button>
      <output>{shared}</output>
    </>
  );
}
