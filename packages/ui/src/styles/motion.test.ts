import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const sourceDirectory = new URL("../", import.meta.url);

const animationOwners = new Set(["skeleton.tsx"]);

function components() {
  return readdirSync(sourceDirectory)
    .filter((name) => name.endsWith(".tsx") && !name.endsWith(".test.tsx"))
    .map((name) => {
      const source = readFileSync(new URL(name, sourceDirectory), "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/^\s*\/\/.*$/gm, "");
      return { name, source };
    });
}

test("components never declare transition duration or easing", () => {
  for (const { name, source } of components()) {
    assert.doesNotMatch(source, /transition(?:Duration|TimingFunction)\s*:/, name);
  }
});

test("components never read duration or easing tokens", () => {
  for (const { name, source } of components()) {
    if (animationOwners.has(name)) continue;
    assert.doesNotMatch(source, /motionVars\.(?:duration|easing)/, name);
  }
});

test("components write no timing or scale literals", () => {
  for (const { name, source } of components()) {
    assert.doesNotMatch(source, /cubic-bezier|\blinear\(|ease-(?:in|out)/, name);
    assert.doesNotMatch(source, /["'`]\s*\d+(?:\.\d+)?m?s\b/, name);
    assert.doesNotMatch(source, /scale\(\s*0?\.\d+/, name);
  }
});

test("only animation owners declare animation timing", () => {
  for (const { name, source } of components()) {
    if (animationOwners.has(name)) continue;
    assert.doesNotMatch(source, /animation(?:Duration|TimingFunction)\s*:/, name);
  }
});

test("components that use the focus ring list its animated properties", () => {
  for (const { name, source } of components()) {
    if (!source.includes("focusRing.")) continue;
    assert.match(source, /transitionProperty:[^;]*outline-color,\s*outline-offset/s, name);
  }
});

test("components never switch outline style on focus", () => {
  for (const { name, source } of components()) {
    assert.doesNotMatch(
      source,
      /":focus-visible":\s*\{[^}]*outlineStyle:\s*"solid"/s,
      `${name} turns the outline on at focus`,
    );
  }
});
