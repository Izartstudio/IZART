"use client";

import type { HomeHeroArtwork } from "@/content/home-hero-artwork";
import { useEffect, useLayoutEffect, useRef } from "react";
import { preload } from "react-dom";
import { getImageProps } from "next/image";
import type { Mesh, MeshBasicMaterial, PlaneGeometry, Texture } from "three";
import { heroLeftImages, heroRightImages } from "@/content/hero-images";
import { useHomeNavigationRevision } from "./home-navigation";
import styles from "./hero-image-field.module.css";

// Stable, repeatable positions keep the scene consistent across renders and visits.
const noise = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};

function textureSource(src: string) {
  // TextureLoader has no srcset support. Use a single bounded image width.
  const { props } = getImageProps({ src, alt: "", fill: true, sizes: "640px" });
  const candidate = props.srcSet?.split(", ").find(item => item.endsWith(" 640w"));
  return candidate?.slice(0, -5) ?? props.src;
}

const introDuration = 3.5;
const introProgress = (elapsed: number) => Math.min(1, elapsed / introDuration);
const cameraTravel = (progress: number) => (1 - Math.cos(Math.PI * progress)) / 2;
let homeCamera: { revision: number; yaw: number; height: number; elapsed: number } | undefined;

export function HeroImageField({ leftImages = heroLeftImages, rightImages = heroRightImages, artwork }: { artwork?: HomeHeroArtwork[]; leftImages?: string[]; rightImages?: string[] }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const revision = useHomeNavigationRevision();

  const isHome = Boolean(artwork?.length);
  if (artwork) {
    for (const { url: src } of artwork.slice(0, 2)) {
      preload(textureSource(src), { as: "image", crossOrigin: "anonymous", fetchPriority: "high" });
    }
  }
  useLayoutEffect(() => {
    if (!isHome) return;
    const section = frameRef.current?.parentElement;
    if (homeCamera?.revision === revision) {
      section?.style.setProperty("--hero-intro", String(cameraTravel(introProgress(homeCamera.elapsed))));
      frameRef.current?.setAttribute("data-returning", "");
    } else {
      section?.style.removeProperty("--hero-intro");
      frameRef.current?.removeAttribute("data-returning");
    }
  }, [isHome, revision]);

  useEffect(() => {
    const frame = frameRef.current;
    const section = frame?.parentElement;
    if (!frame || !section) return;
    const returningCamera = isHome && homeCamera?.revision === revision ? homeCamera : undefined;
    let disposed = false;
    let cleanup = () => { disposed = true; };
    const artworkByUrl = new Map(artwork?.map(image => [image.url, image]));
    const urls = artwork ? [...artworkByUrl.keys()] : [...new Set([...leftImages, ...rightImages])];
    if (!urls.length) return;

    void Promise.all([
      import("three"),
      import("three/addons/postprocessing/EffectComposer.js"),
      import("three/addons/postprocessing/RenderPass.js"),
      import("three/addons/postprocessing/AfterimagePass.js"),
      import("three/addons/postprocessing/OutputPass.js"),
    ]).then(async ([THREE, { EffectComposer }, { RenderPass }, { AfterimagePass }, { OutputPass }]) => {
      if (disposed) return;
      let canvas = document.createElement("canvas");
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        // A failed canvas cannot be reused with different context attributes.
        await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
        if (disposed) return;
        canvas = document.createElement("canvas");
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
      }
      canvas.className = styles.canvas;
      frame.dataset.renderer = "webgl";
      frame.appendChild(canvas);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog("#000000", 6, 32);
      const camera = new THREE.PerspectiveCamera(64, 1, .1, 70);
      camera.rotation.order = "YXZ";
      const composer = new EffectComposer(renderer);
      const trail = new AfterimagePass(0);
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(trail);
      const output = new OutputPass();
      composer.addPass(output);
      const group = new THREE.Group();
      scene.add(group);
      const geometry = new THREE.PlaneGeometry(1, 1);
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin("anonymous");
      const textures = new Set<Texture>();
      const materials = urls.map(() => new THREE.MeshBasicMaterial({
        color: "#b6bcb1", transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false,
      }));
      const imageFade = new Float32Array(urls.length);
      type Card = {
        mesh: Mesh<PlaneGeometry, MeshBasicMaterial>;
        image: number;
        width: number;
        opacity: number;
        desktopOnly: boolean;
      };
      const cards: Card[] = [];
      const artworkCards = urls.map((): Card[] => []);
      const fullCircle = 2 * Math.PI;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      const desktopCount = Math.min(Math.max(90, urls.length), urls.length * 3);
      const touchCount = Math.min(44, desktopCount);
      const placements: { longitude: number; elevation: number; halfWidth: number; halfHeight: number }[] = [];
      // Compose the opening angle, then extend the arrangement around the viewer.
      // Values are horizontal and vertical offsets relative to camera depth.
      const opening: readonly [number, number, number][] = [
        [-1.05, .24, 1.30], [-.64, .09, 1.08], [-.88, -.25, .96],
        [-.35, .39, 1.13], [-.43, -.25, .73], [-.69, -.46, .94],
        [-.19, .12, .62], [.13, .14, .76], [.24, -.16, .78],
        [.44, .02, 1.27], [.71, .23, 1.17], [1.08, .32, 1.34],
        [.32, -.39, .98], [.89, -.37, .94], [-.02, -.46, .73],
      ];
      for (let slot = 0; slot < desktopCount; slot++) {
        const image = slot % urls.length;
        const repeatIndex = Math.floor(slot / urls.length);
        const seed = slot + 1;
        const openingSlot = opening[slot];
        const anchor = openingSlot ? Math.atan(openingSlot[0])
          : repeatIndex ? placements[image].longitude + repeatIndex * fullCircle / 3 : image * goldenAngle;
        const depth = (image + repeatIndex) % 3;
        const radius = [10, 14, 19][depth] + noise(seed + 3201) * 1.8;
        const width = [2.05, 2.45, 2.7][depth] * (openingSlot?.[2] ?? (.8 + noise(seed + 6101) * .42));
        const halfWidth = width / (2 * radius);
        // Reserve room for portrait artwork before its texture has loaded.
        const halfHeight = halfWidth / (artworkByUrl.get(urls[image])?.aspectRatio ?? .65);
        let longitude = (anchor + fullCircle) % fullCircle;
        let elevation = openingSlot ? openingSlot[1] * Math.cos(anchor) : 0;
        let bestClearance = -Infinity;
        for (let attempt = 0; attempt < (openingSlot ? 0 : 64); attempt++) {
          const sample = seed * 101 + attempt;
          const angle = (anchor + (noise(sample) - .5) * (repeatIndex ? .22 : .5) + fullCircle) % fullCircle;
          const level = (noise(sample + 4619) - .5) * 2.3;
          const clearance = placements.reduce((nearest, other) => {
            const angleDifference = Math.abs(angle - other.longitude);
            const horizontal = Math.min(angleDifference, fullCircle - angleDifference);
            const vertical = Math.abs(level - other.elevation);
            const gap = Math.max(horizontal - halfWidth - other.halfWidth, vertical - halfHeight - other.halfHeight);
            return Math.min(nearest, gap);
          }, Infinity);
          if (clearance <= bestClearance) continue;
          bestClearance = clearance;
          longitude = angle;
          elevation = level;
        }
        placements.push({ longitude, elevation, halfWidth, halfHeight });
        const height = elevation * radius;
        const mesh = new THREE.Mesh(geometry, materials[image].clone());
        mesh.position.set(Math.sin(longitude) * radius, height, -Math.cos(longitude) * radius);
        mesh.lookAt(0, height, 0);
        mesh.rotation.y += (noise(seed + 9001) - .5) * .24;
        mesh.scale.set(width, width / 1.25, 1);
        mesh.visible = false;
        group.add(mesh);
        const card = { mesh, image, width, opacity: [1, .85, .66][depth], desktopOnly: slot >= touchCount };
        cards.push(card);
        artworkCards[image].push(card);
      }
      let failed = 0;
      let introElapsed = returningCamera?.elapsed ?? 0;
      let introFinished = false;
      let presented = false;
      let nextImage = 0;
      const loadNextImage = () => {
        if (disposed || nextImage >= urls.length) return;
        const index = nextImage++;
        loader.load(textureSource(urls[index]), imageTexture => {
          if (disposed) { imageTexture.dispose(); return; }
          const source = imageTexture.image as HTMLImageElement;
          const originalAspect = source.width / source.height;
          const texture = imageTexture;
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
          renderer.initTexture(texture);
          textures.add(texture);
          materials[index].map = texture;
          materials[index].needsUpdate = true;
          for (const { mesh, width } of artworkCards[index]) {
            mesh.scale.set(width, width / originalAspect, 1);
            mesh.material.map = texture;
            mesh.material.needsUpdate = true;
          }
          requestFrame();
          loadNextImage();
        }, undefined, () => {
          if (disposed) return;
          failed++;
          if (failed === urls.length) frame.dataset.renderer = "fallback";
          else requestFrame();
          loadNextImage();
        });
      };

      const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
      const touchLayout = window.matchMedia("(max-width: 1024px), (pointer: coarse)");
      const staticHomeLayout = () => isHome && touchLayout.matches;
      let visible = true;
      let raf = 0;
      let previousTime = 0;
      let yaw = staticHomeLayout() ? 0 : returningCamera?.yaw ?? 0;
      let cameraHeight = staticHomeLayout() ? 0 : returningCamera?.height ?? 0;
      let targetYaw = yaw;
      let targetHeight = cameraHeight;
      let dragYaw = 0;
      let motionAmount = 0;
      const viewDirection = new THREE.Vector3();
      const cardDirection = new THREE.Vector3();
      const viewFrustum = new THREE.Frustum();
      const projectionView = new THREE.Matrix4();
      const bounds = new THREE.Sphere();
      let drag: { x: number; y: number; yaw: number; id: number } | null = null;
      let contextLost = false;
      const canRender = () => !contextLost && visible && !document.hidden && !disposed && frame.dataset.renderer !== "fallback";
      const render = (now: number) => {
        raf = 0;
        if (!canRender()) { previousTime = 0; return; }
        const delta = previousTime ? Math.min((now - previousTime) / 1000, .064) : 1 / 60;
        previousTime = now;
        if (!textures.size) { previousTime = 0; return; }
        if (presented) introElapsed += delta;
        const progress = motion.matches ? 1 : introProgress(introElapsed);
        const entrance = cameraTravel(progress);
        if (presented && !introFinished) section.style.setProperty("--hero-intro", String(entrance));

        const blend = 1 - Math.exp(-6 * delta);
        const interactionWeight = motion.matches ? 0 : entrance;
        const desiredYaw = interactionWeight * (targetYaw + dragYaw);
        const desiredHeight = interactionWeight * targetHeight;
        const yawStep = (desiredYaw - yaw) * blend;
        const heightStep = (desiredHeight - cameraHeight) * blend;
        yaw += yawStep;
        cameraHeight += heightStep;
        const speed = Math.abs(yawStep) / delta + Math.abs(heightStep) / delta * .08;
        const intensity = motion.matches ? 0 : Math.min(1, speed * .8);
        motionAmount += (intensity - motionAmount) * (1 - Math.exp(-10 * delta));
        trail.uniforms.damp.value = motionAmount > .005 ? Math.pow(.38 + motionAmount * .2, delta * 60) : 0;
        camera.rotation.set(0, yaw, 0);
        camera.position.set(0, cameraHeight, 0);
        if (!introFinished) camera.position.z += 16 * (1 - entrance);
        if (!introFinished && progress === 1) {
          introFinished = true;
          section.style.setProperty("--hero-intro", "1");
          frame.dataset.intro = "complete";
        }
        let imagesFading = false;
        materials.forEach((material, index) => {
          if (!material.map) return;
          imageFade[index] = motion.matches || returningCamera ? 1 : Math.min(1, imageFade[index] + delta / .65);
          material.opacity = .88 * imageFade[index];
          if (imageFade[index] < 1) imagesFading = true;
        });
        camera.getWorldDirection(viewDirection);
        projectionView.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        viewFrustum.setFromProjectionMatrix(projectionView);
        let hasVisibleArtwork = false;
        const compact = touchLayout.matches;
        for (const card of cards) {
          const { mesh, image } = card;
          mesh.visible = false;
          const opacity = materials[image].opacity;
          if (!opacity || (compact && card.desktopOnly)) continue;
          cardDirection.copy(mesh.position).sub(camera.position);
          const forwardDistance = cardDirection.dot(viewDirection);
          const clearance = THREE.MathUtils.smoothstep(forwardDistance, 4.5, 8);
          if (!clearance) continue;
          bounds.center.copy(mesh.position);
          bounds.radius = Math.hypot(mesh.scale.x, mesh.scale.y) / 2;
          if (!viewFrustum.intersectsSphere(bounds)) continue;
          const alignment = Math.max(0, cardDirection.normalize().dot(viewDirection));
          const facing = .36 + .64 * THREE.MathUtils.smoothstep(alignment, .42, .97);
          mesh.material.opacity = opacity * facing * clearance * card.opacity;
          mesh.visible = true;
          hasVisibleArtwork = true;
        }
        composer.render(delta);
        if (!presented && hasVisibleArtwork) {
          presented = true;
          frame.dataset.ready = "true";
        } else if (!presented && !imagesFading && textures.size + failed === urls.length) {
          frame.dataset.renderer = "fallback";
          previousTime = 0;
          return;
        }
        if (isHome && presented) homeCamera = { revision, yaw, height: cameraHeight, elapsed: Math.min(introDuration, motion.matches ? introDuration : introElapsed) };
        const stillTurning = Math.abs(desiredYaw - yaw) > .00005 || Math.abs(desiredHeight - cameraHeight) > .00005;
        const hoverPending = !motion.matches && (Math.abs(targetYaw + dragYaw - yaw) > .00005 || Math.abs(targetHeight - cameraHeight) > .00005);
        if (imagesFading || !introFinished || stillTurning || hoverPending || motionAmount > .001) requestFrame();
        else previousTime = 0;
      };
      function requestFrame() { if (!raf && canRender()) raf = requestAnimationFrame(render); }
      let resizeFrame = 0;
      let lastWidth = 0;
      let lastHeight = 0;
      let lastRatio = 0;
      const resize = () => {
        resizeFrame = 0;
        const width = Math.max(1, frame.clientWidth);
        const height = Math.max(1, frame.clientHeight);
        const ratio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2_500_000 / (width * height)));
        if (width === lastWidth && height === lastHeight && ratio === lastRatio) return;
        lastWidth = width;
        lastHeight = height;
        lastRatio = ratio;
        // Keep a comparable horizontal field of view as the aspect ratio changes.
        camera.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(1.05 * height / width)), 42, 83);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(ratio);
        renderer.setSize(width, height, false);
        composer.setPixelRatio(renderer.getPixelRatio());
        composer.setSize(width, height);
        requestFrame();
      };
      const pointerMove = (event: PointerEvent) => {
        if (motion.matches || !visible || staticHomeLayout() || (isHome && event.pointerType === "touch")) return;
        const bounds = frame.getBoundingClientRect();
        if (!drag && (event.clientY < bounds.top || event.clientY > bounds.bottom || event.clientX < bounds.left || event.clientX > bounds.right)) return;
        if (event.pointerType === "mouse" && !drag) {
          const horizontal = THREE.MathUtils.clamp((event.clientX - bounds.left) / bounds.width * 2 - 1, -1, 1);
          const vertical = THREE.MathUtils.clamp((event.clientY - bounds.top) / bounds.height * 2 - 1, -1, 1);
          targetYaw = -horizontal * 2.2;
          targetHeight = -vertical * 7.5;
        }
        if (drag && drag.id === event.pointerId) dragYaw = drag.yaw - (event.clientX - drag.x) / bounds.width * 2.4;
        requestFrame();
      };
      const pointerDown = (event: PointerEvent) => {
        if (motion.matches || staticHomeLayout() || (isHome && event.pointerType === "touch") || event.button !== 0 || (event.target as Element).closest("a,button,input")) return;
        if (drag || !event.isPrimary) return;
        drag = { x: event.clientX, y: event.clientY, yaw: dragYaw, id: event.pointerId };
      };
      const pointerUp = (event: PointerEvent) => { if (drag?.id === event.pointerId) drag = null; };
      const pointerLeave = () => {
        drag = null;
        targetYaw = yaw - dragYaw;
        targetHeight = cameraHeight;
      };
      const onLayoutChange = () => {
        if (staticHomeLayout()) {
          drag = null;
          yaw = targetYaw = dragYaw = 0;
          cameraHeight = targetHeight = 0;
          motionAmount = 0;
        }
        requestFrame();
      };
      const onVisibility = () => { previousTime = 0; if (canRender()) requestFrame(); };
      const onMotion = () => { introFinished = false; introElapsed = introDuration; targetYaw = 0; targetHeight = 0; requestFrame(); };
      const onContextLost = (event: Event) => {
        event.preventDefault();
        contextLost = true;
        cancelAnimationFrame(raf);
        raf = 0;
        previousTime = 0;
      };
      const onContextRestored = () => {
        contextLost = false;
        requestFrame();
      };
      canvas.addEventListener("webglcontextlost", onContextLost);
      canvas.addEventListener("webglcontextrestored", onContextRestored);
      const resizeObserver = new ResizeObserver(() => {
        if (!resizeFrame) resizeFrame = requestAnimationFrame(resize);
      });
      resizeObserver.observe(frame);
      const intersectionObserver = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; onVisibility(); });
      intersectionObserver.observe(section);
      window.addEventListener("pointermove", pointerMove, { passive: true });
      section.addEventListener("pointerdown", pointerDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", pointerLeave);
      window.addEventListener("pointerup", pointerUp);
      window.addEventListener("pointercancel", pointerUp);
      document.addEventListener("visibilitychange", onVisibility);
      motion.addEventListener("change", onMotion);
      touchLayout.addEventListener("change", onLayoutChange);
      resize();
      for (let index = 0; index < 6; index++) loadNextImage();
      cleanup = () => {
        disposed = true;
        cancelAnimationFrame(raf);
        resizeObserver.disconnect();
        cancelAnimationFrame(resizeFrame);
        intersectionObserver.disconnect();
        window.removeEventListener("pointermove", pointerMove);
        section.removeEventListener("pointerdown", pointerDown);
        document.documentElement.removeEventListener("pointerleave", pointerLeave);
        window.removeEventListener("pointerup", pointerUp);
        window.removeEventListener("pointercancel", pointerUp);
        document.removeEventListener("visibilitychange", onVisibility);
        motion.removeEventListener("change", onMotion);
        touchLayout.removeEventListener("change", onLayoutChange);
        textures.forEach(texture => texture.dispose());
        materials.forEach(material => material.dispose());
        cards.forEach(card => card.mesh.material.dispose());
        geometry.dispose();
        trail.dispose();
        output.dispose();
        composer.dispose();
        canvas.removeEventListener("webglcontextlost", onContextLost);
        canvas.removeEventListener("webglcontextrestored", onContextRestored);
        renderer.dispose();
        renderer.forceContextLoss();
        canvas.remove();
        delete frame.dataset.ready;
        delete frame.dataset.intro;
        delete frame.dataset.renderer;
      };
    }).catch(() => { if (!disposed) frame.dataset.renderer = "fallback"; });
    return () => cleanup();
  }, [leftImages, rightImages, artwork, isHome, revision]);

  return <div ref={frameRef} className={styles.field} data-renderer="pending" aria-hidden="true" />;
}
