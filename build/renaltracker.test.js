import assert from "node:assert/strict";
import { test } from "node:test";
import { isOn, pickStage, toRootPaths, usedImages } from "./renaltracker.js";

const PAGE = "<p>a</p>\n  <!-- @waitlist -->\n  <p>wait</p>\n  <!-- @end -->\n  <!-- @launch -->\n  <p>go</p>\n  <!-- @end -->\n<p>b</p>\n";

test("each stage keeps its own blocks and leaves no markers", () => {
  assert.equal(pickStage(PAGE, false), "<p>a</p>\n  <p>wait</p>\n<p>b</p>\n");
  assert.equal(pickStage(PAGE, true), "<p>a</p>\n  <p>go</p>\n<p>b</p>\n");
});

test("a marker without its pair stops the build", () => {
  assert.throws(() => pickStage("<!-- @launch -->x", true));
  assert.throws(() => pickStage("x<!-- @end -->", true));
  assert.throws(() => pickStage("<!-- @launch -->x<!-- @waitlist -->y<!-- @end -->", true));
});

test("only our own links move to the root", () => {
  assert.equal(toRootPaths('<a href="/renaltracker/">'), '<a href="/">');
  assert.equal(toRootPaths('<a href="/renaltracker/privacy/">'), '<a href="/privacy/">');
  const outside = '<a href="https://zylvie.com/renaltracker/p/x"><img src="/images/renaltracker-wordmark.png">';
  assert.equal(toRootPaths(outside), outside);
});

test("images are listed once each", () => {
  assert.deepEqual(usedImages('<img src="/images/a.png"><img src="/images/a.png"><link href="/images/b.png">'), ["/images/a.png", "/images/b.png"]);
});

test("a switch is on only when it says true", () => {
  assert.deepEqual(["true", " TRUE ", "false", "", undefined, "1"].map(isOn), [true, true, false, false, false, false]);
});
