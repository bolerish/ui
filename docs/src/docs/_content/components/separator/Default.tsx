import { spacingVars } from "@bolerish/tokens/semantic.stylex";
import { Separator } from "@bolerish/ui/separator";
export default function Default() {
  return (
    <div style={{ display: "grid", gap: spacingVars.space5, width: "20rem", maxWidth: "100%" }}>
      <div style={{ display: "grid", gap: spacingVars.space3, justifyItems: "center" }}>
        <span>Account information</span>
        {/* @example-start */}
        <Separator />
        {/* @example-end */}
      </div>
      <div
        style={{
          alignItems: "center",
          display: "flex",
          gap: spacingVars.space3,
          justifyContent: "center",
        }}
      >
        Profile
        {/* @example-start */}
        <Separator orientation="vertical" />
        {/* @example-end */}
        Security
      </div>
    </div>
  );
}
