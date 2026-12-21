import assert from "node:assert/strict";
import test from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { RollingNumber } from "../dist/rolling-number.js";

function render(props: Parameters<typeof RollingNumber>[0]) {
  return renderToStaticMarkup(createElement(RollingNumber, props));
}

function accessibleText(html: string) {
  return html.match(/^<span[^>]*><span[^>]*>([^<]*)<\/span>/)![1];
}

function visibleColumns(html: string) {
  return html.match(/aria-hidden="true"/g)?.length ?? 0;
}

test("exposes the full formatted value as text and hides the rolling digits", () => {
  const html = render({ value: 1234.5, format: { minimumFractionDigits: 1 }, locales: "en-US" });
  assert.equal(accessibleText(html), "1,234.5");
  assert.equal(visibleColumns(html), 1);
});

test("formats currency, percent and negative values like Intl.NumberFormat", () => {
  assert.equal(
    accessibleText(
      render({ value: 9.5, locales: "en-US", format: { style: "currency", currency: "USD" } }),
    ),
    "$9.50",
  );
  assert.equal(
    accessibleText(render({ value: 0.256, locales: "en-US", format: { style: "percent" } })),
    "26%",
  );
  assert.equal(accessibleText(render({ value: -42, locales: "en-US" })), "-42");
});

test("each digit becomes one window whose strip is offset to that digit", () => {
  const html = render({ value: 305, locales: "en-US" });
  const values = [...html.matchAll(/translateY\((-?\d+)%\)/g)].map((match) => Number(match[1]));
  assert.deepEqual(values, [-30, 0, -50]);
});

test("renders the locale's own digits and keeps them in the strip", () => {
  const html = render({ value: 12, locales: "ar-EG" });
  assert.equal(accessibleText(html), "١٢");
  for (const glyph of ["٠", "٥", "٩"]) assert.ok(html.includes(`>${glyph}</span>`));
});

test("forwards span props and accepts a class name", () => {
  const html = render({ value: 7, className: "total", id: "total", locales: "en-US" });
  assert.match(html, /id="total"/);
  assert.match(html, /class="[^"]*total[^"]*"/);
});
