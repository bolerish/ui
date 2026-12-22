import { HeartIcon, StarIcon } from "@phosphor-icons/react/ssr";
import { useState } from "react";

import { ToggleGroup, ToggleGroupItem } from "../../dist/toggle-group.js";
import { ToggleIcon } from "../../dist/toggle-icon.js";
import { Toggle } from "../../dist/toggle.js";

const heart = <ToggleIcon icon={<HeartIcon />} pressedIcon={<HeartIcon weight="fill" />} />;
const star = <ToggleIcon icon={<StarIcon />} pressedIcon={<StarIcon weight="fill" />} />;

function ControlledToggle() {
  const [pressed, setPressed] = useState(false);
  return (
    <>
      <Toggle
        data-testid="controlled"
        aria-label="Like"
        pressed={pressed}
        onPressedChange={setPressed}
      >
        {heart}
      </Toggle>
      <button type="button" onClick={() => setPressed(false)}>
        Clear
      </button>
    </>
  );
}

export default function ToggleIcons() {
  return (
    <main style={{ display: "grid", gap: 16, justifyItems: "start", padding: 16 }}>
      <div data-testid="reference" style={{ display: "flex", gap: 8 }}>
        <HeartIcon data-icon="heart-regular" />
        <HeartIcon data-icon="heart-fill" weight="fill" />
        <StarIcon data-icon="star-regular" />
        <StarIcon data-icon="star-fill" weight="fill" />
      </div>
      <Toggle data-testid="uncontrolled" aria-label="Like">
        {heart}
      </Toggle>
      <Toggle data-testid="labelled" defaultPressed>
        {heart}
        Like
      </Toggle>
      <ControlledToggle />
      <Toggle data-testid="disabled-pressed" aria-label="Like" defaultPressed disabled>
        {heart}
      </Toggle>
      <Toggle data-testid="disabled" aria-label="Like" disabled>
        {heart}
      </Toggle>
      <ToggleGroup data-testid="single" aria-label="Single favorite">
        <ToggleGroupItem value="heart" aria-label="Heart">
          {heart}
        </ToggleGroupItem>
        <ToggleGroupItem value="star" aria-label="Star">
          {star}
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup data-testid="multiple" aria-label="Multiple favorites" multiple>
        <ToggleGroupItem value="heart" aria-label="Heart">
          {heart}
        </ToggleGroupItem>
        <ToggleGroupItem value="star" aria-label="Star">
          {star}
        </ToggleGroupItem>
      </ToggleGroup>
      <div data-testid="sizes" style={{ display: "flex", gap: 8 }}>
        {(["sm", "md", "lg"] as const).map((size) => (
          <span key={size} style={{ display: "flex", gap: 8 }}>
            <Toggle size={size} aria-label="Like">
              {heart}
            </Toggle>
            <Toggle size={size} aria-label="Like" defaultPressed>
              {heart}
            </Toggle>
          </span>
        ))}
      </div>
    </main>
  );
}
