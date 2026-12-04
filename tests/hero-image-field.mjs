import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import { JSDOM } from "jsdom";
import * as React from "react";
import { createRoot } from "react-dom/client";

const dom = new JSDOM('<div id="root"></div>');
Object.assign(global, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(document, "hidden", { value: false });
const frames = new Map();
let nextFrame = 0;
let time = 0;
global.requestAnimationFrame = callback => { frames.set(++nextFrame, callback); return nextFrame; };
global.cancelAnimationFrame = id => frames.delete(id);
global.ResizeObserver = class { observe() {} disconnect() {} };
global.IntersectionObserver = class { observe() {} disconnect() {} };
Object.defineProperty(window.HTMLElement.prototype, "clientWidth", { get: () => 2560 });
Object.defineProperty(window.HTMLElement.prototype, "clientHeight", { get: () => 1440 });
const motionListeners = new Set();
const motion = { matches: false, addEventListener: (_, callback) => motionListeners.add(callback), removeEventListener: (_, callback) => motionListeners.delete(callback) };
window.matchMedia = query => query.includes("reduced-motion") ? motion : { matches: false, addEventListener() {}, removeEventListener() {} };

class Vector {
  x = 0; y = 0; z = 0;
  set(x, y, z) { Object.assign(this, { x, y, z }); return this; }
  copy(value) { return this.set(value.x, value.y, value.z); }
  sub(value) { this.x -= value.x; this.y -= value.y; this.z -= value.z; return this; }
  dot(value) { return this.x * value.x + this.y * value.y + this.z * value.z; }
  normalize() { const length = Math.hypot(this.x, this.y, this.z); return this.set(this.x / length, this.y / length, this.z / length); }
}
let camera;
let renders = 0;
let created = 0;
let disposed = 0;
const downloads = [];
class Camera {
  constructor() { camera = this; }
  position = new Vector();
  rotation = { order: "", set() {} };
  getWorldDirection(value) { value.set(0, 0, -1); }
  updateProjectionMatrix() {}
}
class Material {
  constructor(options) { Object.assign(this, options); }
  clone() { return new Material(this); }
  dispose() {}
}
const three = {
  WebGLRenderer: class {
    constructor() { created++; }
    capabilities = { getMaxAnisotropy: () => 1 };
    initTexture() {} setPixelRatio(value) { this.ratio = value; } getPixelRatio() { return this.ratio; }
    setSize() {} forceContextLoss() {} dispose() { disposed++; }
  },
  PerspectiveCamera: Camera,
  Scene: class { add() {} }, Fog: class {}, Group: class { add() {} }, PlaneGeometry: class { dispose() {} },
  MeshBasicMaterial: Material,
  Mesh: class { constructor(_, material) { this.material = material; } position = new Vector(); scale = new Vector(); rotation = { y: 0 }; lookAt() {} },
  TextureLoader: class { setCrossOrigin() {} load(_, resolve) { downloads.push(resolve); } },
  Vector3: Vector, Sphere: class { center = new Vector(); }, Matrix4: class { multiplyMatrices() {} },
  // Simulate an opening angle with no visible artwork until the camera advances.
  Frustum: class { setFromProjectionMatrix() {} intersectsSphere() { return camera.position.z < 10; } },
  MathUtils: { clamp: (value, min, max) => Math.max(min, Math.min(max, value)), radToDeg: value => value * 180 / Math.PI,
    smoothstep: (value, min, max) => { const x = Math.max(0, Math.min(1, (value - min) / (max - min))); return x * x * (3 - 2 * x); } },
};
const exported = {};
const source = fs.readFileSync("src/components/home/hero-image-field.client.tsx", "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React } }).outputText;
new Function("require", "exports", "React", compiled)(name => {
  if (name === "react") return React;
  if (name === "next/image") return { getImageProps: ({ src }) => ({ props: { src } }) };
  if (name === "@/content/hero-images") return { heroLeftImages: [], heroRightImages: [] };
  if (name === "./home-navigation") return { useHomeNavigationRevision: () => 0 };
  if (name.endsWith(".module.css")) return { field: "field", canvas: "canvas" };
  if (name === "three") return three;
  if (name.endsWith("EffectComposer.js")) return { EffectComposer: class { addPass() {} setPixelRatio() {} setSize() {} render() { renders++; } dispose() {} } };
  if (name.endsWith("RenderPass.js")) return { RenderPass: class {} };
  if (name.endsWith("AfterimagePass.js")) return { AfterimagePass: class { uniforms = { damp: { value: 0 } }; dispose() {} } };
  if (name.endsWith("OutputPass.js")) return { OutputPass: class { dispose() {} } };
  throw new Error(name);
}, exported, React);
const root = createRoot(document.getElementById("root"));
await React.act(async () => root.render(React.createElement(React.StrictMode, null,
  React.createElement("section", null, React.createElement(exported.HeroImageField, { artwork: [{ url: "/hero.png" }] })))));
assert.equal(created, 1, "Strict Mode does not leak an asynchronous renderer");
for (const resolve of downloads.splice(0)) resolve({ image: { width: 640, height: 480 }, dispose() {} });
function flush(count) {
  React.act(() => { for (let index = 0; index < count; index++) {
    time += 16;
    const callbacks = [...frames.values()]; frames.clear();
    for (const callback of callbacks) callback(time);
  } });
}
const field = document.querySelector(".field");
flush(70);
assert.ok(camera.position.z > 10 && camera.position.z < 16, `intro advances before any artwork is visible: z=${camera.position.z}, state=${field.dataset.renderer}, renders=${renders}, frames=${frames.size}`);
assert.equal(field.dataset.ready, undefined);
assert.equal(field.dataset.renderer, "webgl", "fading in unseen textures must not prematurely select the fallback");
flush(200);
assert.equal(field.dataset.ready, "true", "moving camera reveals the artwork");
assert.equal(field.dataset.intro, "complete", "intro finishes without pointer input");
assert.equal(camera.position.z, 0);
motion.matches = true;
for (const listener of motionListeners) listener();
flush(1);
assert.equal(camera.position.z, 0, "reduced motion shows the settled composition");
motion.matches = false;
for (const listener of motionListeners) listener();
flush(1);
assert.ok(camera.position.z > 15, "turning motion back on restarts the entrance");
await React.act(async () => root.unmount());
assert.equal(frames.size, 0, "cleanup cancels animation work");
assert.equal(disposed, created, "cleanup disposes every renderer");
assert.ok(renders > 0);
console.log("PASS: hero starts with unseen artwork, plays to completion, handles motion preferences, and cleans up");
