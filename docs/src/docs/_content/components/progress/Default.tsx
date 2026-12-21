import { spacingVars } from "@bolerish/tokens/semantic.stylex";
import { Progress } from "@bolerish/ui/progress";
export default function Default() {
  return (
    <div style={{ display: "grid", gap: spacingVars.space3, width: "20rem", maxWidth: "100%" }}>
      {/* @example-start */}
      <Progress aria-label="File upload progress" value={64} />
      <Progress aria-label="In progress" value={null} />
      {/* @example-end */}
    </div>
  );
}
