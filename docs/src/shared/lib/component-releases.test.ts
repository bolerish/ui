import assert from "node:assert/strict";
import test from "node:test";

import { isNewComponent } from "./component-releases.ts";

test("components are new in their release and until it ships, then stop being new", () => {
  assert.equal(isNewComponent("components", "snackbar", "0.18.0"), true);
  assert.equal(isNewComponent("components", "snackbar", "0.17.0"), true);
  assert.equal(isNewComponent("components", "snackbar", "0.18.1"), false);
  assert.equal(isNewComponent("components", "snackbar", "0.19.0"), false);
  assert.equal(isNewComponent("components", "snackbar", "1.0.0"), false);
  assert.equal(isNewComponent("components", "snackbar", "1.18.0"), false);
  assert.equal(isNewComponent("components", "rolling-number", "2.1.2"), true);
  assert.equal(isNewComponent("components", "rolling-number", "2.2.0"), true);
  assert.equal(isNewComponent("components", "rolling-number", "2.2.1"), false);
  assert.equal(isNewComponent("components", "rolling-number", "2.10.0"), false);
  assert.equal(isNewComponent("components", "stack", "2.1.2"), true);
  assert.equal(isNewComponent("components", "stack", "3.0.0"), true);
  assert.equal(isNewComponent("components", "stack", "3.0.1"), false);
  assert.equal(isNewComponent("components", "button", "0.18.1"), false);
  assert.equal(isNewComponent("guide", "snackbar", "0.18.0"), false);
  assert.equal(isNewComponent("api", "snackbar", "0.18.0"), false);
  assert.equal(isNewComponent("components", "constructor", "0.18.1"), false);
});
