import { test } from "node:test";
import assert from "node:assert/strict";
import { BUILT_IN_TRAKT_APP, isExtensionId, resolveTraktClient } from "../dist-test/trakt-app.js";

// Fake values only.
const OWN = "fake0own0client0id0aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const SHARED = "fake0shared0client0id0bbbbbbbbbbbbbbbbbbbbbbbbbbb";
const EXT = "abcdefghijklmnopabcdefghijklmnop";
const OTHER_EXT = "ponmlkjihgfedcbaponmlkjihgfedcba";
const builtIn = { clientId: SHARED, extensionId: EXT };

test("an extension id is 32 letters a to p", () => {
  assert.equal(isExtensionId(EXT), true);
  assert.equal(isExtensionId("abcdefghijklmnopqrstuvwxyzabcdef"), false);
  assert.equal(isExtensionId("short"), false);
  assert.equal(isExtensionId(undefined), false);
});

test("a pasted Client ID always wins and can sign in", () => {
  assert.deepEqual(resolveTraktClient(` ${OWN} `, OTHER_EXT, builtIn), { clientId: OWN, source: "own", canSignIn: true });
});

test("without a pasted one, the built-in app is used, signing in only on its own extension id", () => {
  assert.deepEqual(resolveTraktClient(undefined, EXT, builtIn), { clientId: SHARED, source: "built-in", canSignIn: true });
  assert.deepEqual(resolveTraktClient(undefined, OTHER_EXT, builtIn), { clientId: SHARED, source: "built-in", canSignIn: false });
  assert.deepEqual(resolveTraktClient("not valid!", undefined, builtIn), { clientId: SHARED, source: "built-in", canSignIn: false });
});

test("a built-in app without a valid extension id never signs in", () => {
  assert.equal(resolveTraktClient(undefined, "", { clientId: SHARED, extensionId: "" })?.canSignIn, false);
});

test("no pasted id and no built-in app means no client", () => {
  assert.equal(resolveTraktClient(undefined, EXT, { clientId: "", extensionId: "" }), undefined);
});

test("the shipped built-in app is either unset or complete", () => {
  if (!BUILT_IN_TRAKT_APP.clientId) {
    assert.equal(BUILT_IN_TRAKT_APP.extensionId, "");
    return;
  }
  assert.ok(resolveTraktClient(undefined, BUILT_IN_TRAKT_APP.extensionId), "the built-in Client ID must look like one");
  assert.equal(isExtensionId(BUILT_IN_TRAKT_APP.extensionId), true);
});
