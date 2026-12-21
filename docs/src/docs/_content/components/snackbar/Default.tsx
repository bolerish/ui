import { Snackbar } from "@bolerish/ui/snackbar";
import { Toggle } from "@bolerish/ui/toggle";
import { useState } from "react";

export default function Default() {
  /* @example-start */
  const [open, setOpen] = useState(false);
  /* @example-end */

  return (
    <>
      {/* @example-start */}
      <Toggle pressed={open} onPressedChange={setOpen}>
        Show status
      </Toggle>
      <Snackbar tone="success" open={open} onOpenChange={setOpen}>
        <output>Operational</output>
      </Snackbar>
      {/* @example-end */}
    </>
  );
}
