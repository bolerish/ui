import uiPackage from "../../../../packages/ui/package.json" with { type: "json" };

const introducedIn = new Map([
  ["snackbar", "0.18.0"],
  ["rolling-number", "2.2.0"],
  ["floating-toolbar", "2.3.0"],
]);

function parse(version: string) {
  return version.split(".").map((part) => Number.parseInt(part, 10));
}

function isSameOrLater(introduced: string, current: string) {
  const [a, b] = [parse(introduced), parse(current)];
  for (let index = 0; index < 3; index += 1) {
    if (a[index] !== b[index]) return a[index] > b[index];
  }
  return true;
}

/** Mark components introduced in the current UI release or still waiting for the next one. */
export function isNewComponent(section: string, slug: string, version = uiPackage.version) {
  const introduced = section === "components" ? introducedIn.get(slug) : undefined;
  return introduced !== undefined && isSameOrLater(introduced, version);
}
