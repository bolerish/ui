import { Slider } from "@bolerish/ui/slider";
export default function Default() {
  return (
    <div style={{ width: "20rem", maxWidth: "100%" }}>
      {/* @example-start */}
      <Slider aria-label="Volume" defaultValue={40} />
      {/* @example-end */}
    </div>
  );
}
