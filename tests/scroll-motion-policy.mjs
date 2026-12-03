import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const exports = {};
const compiled = ts.transpileModule(readFileSync("src/lib/scroll-motion-policy.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
new Function("exports", compiled)(exports);
const { scrollMotionPolicy } = exports;
const safari = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/26.4 Safari/605.1.15";
const chrome = "Mozilla/5.0 AppleWebKit/537.36 Chrome/145.0.0.0 Safari/537.36";

test("Safari keeps native scrolling and uses compositor parallax when supported", () => {
  const policy = scrollMotionPolicy({ userAgent: safari, nativeTimeline: true, desktop: true, reducedMotion: false });
  assert.equal(policy.smoothWheel, false);
  assert.equal(policy.depth, "native");
});
test("older Safari never falls back to a competing JavaScript parallax loop", () => {
  const policy = scrollMotionPolicy({ userAgent: safari, nativeTimeline: false, desktop: true, reducedMotion: false });
  assert.equal(policy.smoothWheel, false);
  assert.equal(policy.depth, "off");
});
test("iOS browsers sharing WebKit also retain native scrolling", () => {
  const policy = scrollMotionPolicy({ userAgent: "Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 CriOS/145.0 Mobile Safari/604.1", nativeTimeline: true, desktop: false, reducedMotion: false });
  assert.equal(policy.smoothWheel, false);
  assert.equal(policy.depth, "native");
});
test("desktop Chromium can combine wheel easing with native scroll animations", () => {
  const policy = scrollMotionPolicy({ userAgent: chrome, nativeTimeline: true, desktop: true, reducedMotion: false });
  assert.equal(policy.smoothWheel, true);
  assert.equal(policy.depth, "native");
});
test("small screens keep native touch scrolling", () => {
  const policy = scrollMotionPolicy({ userAgent: chrome, nativeTimeline: true, desktop: false, reducedMotion: false });
  assert.equal(policy.smoothWheel, false);
});
test("non-WebKit browsers without timelines use the bounded animation fallback", () => {
  const policy = scrollMotionPolicy({ userAgent: "Mozilla/5.0 Gecko/20100101 Firefox/145.0", nativeTimeline: false, desktop: true, reducedMotion: false });
  assert.equal(policy.depth, "raf");
});
test("reduced motion disables depth and easing regardless of browser support", () => {
  for (const userAgent of [safari, chrome]) {
    const policy = scrollMotionPolicy({ userAgent, nativeTimeline: true, desktop: true, reducedMotion: true });
    assert.equal(policy.depth, "off");
    assert.equal(policy.smoothWheel, false);
  }
});
