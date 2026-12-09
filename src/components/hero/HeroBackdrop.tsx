"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

// Raw hex values, so shader colours match the CSS exactly.
const col = (hex: number) =>
  new THREE.Color().setHex(hex, THREE.LinearSRGBColorSpace);

const BG_DEEP = 0x03140f;
const BG_MID = 0x062a1f;
const EMERALD = 0x0f7b5a;
const BRIGHT = 0x2fbf8f;
const GOLD = 0xc9a961;

const skyVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const skyFrag = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeep, uMid, uEmerald, uBright;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  void main() {
    vec2 uv = vUv;
    vec3 c = mix(uDeep, uMid, smoothstep(0.15, 0.6, uv.y) * (1.0 - smoothstep(0.65, 1.0, uv.y)));

    // Two slow aurora curtains
    for (int i = 0; i < 2; i++) {
      float fi = float(i);
      float wave = noise(vec2(uv.x * 2.5 + uTime * 0.04 + fi * 7.0, uTime * 0.03));
      float y = 0.62 + fi * 0.12 + (wave - 0.5) * 0.3;
      float d = uv.y - y;
      float band = exp(-abs(d) * (d > 0.0 ? 7.0 : 22.0));
      float rays = 0.55 + 0.45 * noise(vec2(uv.x * 28.0 + fi * 3.0 - uTime * 0.12, uTime * 0.08));
      c += mix(uEmerald, uBright, fi * 0.5) * band * rays * 0.27;
    }

    // Glow behind the portrait
    vec2 p = (uv - vec2(0.5, 0.52)) * vec2(1.5, 1.2);
    c += uEmerald * exp(-dot(p, p) * 7.0) * 0.45;

    // Darken the top corners so the headline and paragraph stay readable
    float corners = smoothstep(0.1, 0.4, abs(uv.x - 0.5)) * smoothstep(0.4, 0.8, uv.y);
    c = mix(c, uDeep, corners * 0.9);

    gl_FragColor = vec4(c, 1.0);
  }
`;

const landVert = /* glsl */ `
  uniform float uTime;
  varying vec2 vGrid;
  varying float vHeight, vDist;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  void main() {
    vec3 pos = position;
    vec2 flow = vec2(pos.x, pos.z - uTime * 0.6);
    float n = noise(flow * 0.22) * 0.65 + noise(flow * 0.55) * 0.35;
    // Flat valley in the middle, mountains rising at both sides
    float side = smoothstep(2.0, 11.0, abs(pos.x));
    pos.y += n * n * (0.7 + side * 7.0);

    vGrid = flow;
    vHeight = pos.y;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vDist = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const landFrag = /* glsl */ `
  uniform vec3 uDeep, uMid, uBright, uGold;
  varying vec2 vGrid;
  varying float vHeight, vDist;

  void main() {
    vec2 g = vGrid * 1.4;
    vec2 w = fwidth(g);
    vec2 a = abs(fract(g - 0.5) - 0.5) / max(w, vec2(0.0001));
    float line = 1.0 - min(min(a.x, a.y), 1.0);

    vec3 base = mix(uDeep, uMid, clamp(vHeight / 5.0, 0.0, 1.0));
    vec3 glow = mix(uBright, uGold, smoothstep(2.4, 5.0, vHeight));
    vec3 c = mix(base, glow, line * 0.55);

    // Distance fog: the far edge melts into the sky
    float alpha = 1.0 - smoothstep(14.0, 38.0, vDist);
    gl_FragColor = vec4(c, alpha);
  }
`;

const dustVert = /* glsl */ `
  uniform float uTime, uPixelRatio;
  attribute float aSeed;
  varying float vTwinkle;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.35 + aSeed * 20.0) * 0.5;
    pos.x += cos(uTime * 0.25 + aSeed * 35.0) * 0.4;
    vTwinkle = 0.35 + 0.65 * abs(sin(uTime * 0.8 + aSeed * 50.0));
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = min((26.0 + aSeed * 48.0) * uPixelRatio / -mv.z, 14.0 * uPixelRatio);
    gl_Position = projectionMatrix * mv;
  }
`;

const dustFrag = /* glsl */ `
  uniform vec3 uGold;
  varying float vTwinkle;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uGold, a * vTwinkle);
  }
`;

export default function HeroBackdrop({ className = "" }: { className?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      return; // No WebGL: the hero keeps its solid background
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 768px)").matches;
    const ratio = Math.min(window.devicePixelRatio, mobile ? 1.25 : 1.5);
    renderer.setPixelRatio(ratio);
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 80);
    const time = { value: 0 };
    const disposables: { dispose(): void }[] = [];
    const keep = <T extends { dispose(): void }>(x: T) => {
      disposables.push(x);
      return x;
    };

    // Sky and aurora (always drawn first)
    const sky = new THREE.Mesh(
      keep(new THREE.PlaneGeometry(2, 2)),
      keep(new THREE.ShaderMaterial({
        vertexShader: skyVert,
        fragmentShader: skyFrag,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uTime: time,
          uDeep: { value: col(BG_DEEP) },
          uMid: { value: col(BG_MID) },
          uEmerald: { value: col(EMERALD) },
          uBright: { value: col(BRIGHT) },
        },
      })),
    );
    sky.frustumCulled = false;
    sky.renderOrder = -1;
    scene.add(sky);

    // Flowing 3D mountains
    const landGeo = keep(new THREE.PlaneGeometry(48, 36, mobile ? 80 : 160, mobile ? 60 : 120));
    landGeo.rotateX(-Math.PI / 2);
    const land = new THREE.Mesh(
      landGeo,
      keep(new THREE.ShaderMaterial({
        vertexShader: landVert,
        fragmentShader: landFrag,
        transparent: true,
        uniforms: {
          uTime: time,
          uDeep: { value: col(BG_DEEP) },
          uMid: { value: col(BG_MID) },
          uBright: { value: col(BRIGHT) },
          uGold: { value: col(GOLD) },
        },
      })),
    );
    land.position.set(0, -4.2, -14);
    land.frustumCulled = false;
    scene.add(land);

    // Gold fireflies at different depths
    const count = mobile ? 60 : 180;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 1] = Math.random() * 10 - 3.5;
      positions[i * 3 + 2] = -Math.random() * 18 + 1;
      seeds[i] = Math.random();
    }
    const dustGeo = keep(new THREE.BufferGeometry());
    dustGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    dustGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    const dust = new THREE.Points(
      dustGeo,
      keep(new THREE.ShaderMaterial({
        vertexShader: dustVert,
        fragmentShader: dustFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: time, uPixelRatio: { value: ratio }, uGold: { value: col(GOLD) } },
      })),
    );
    scene.add(dust);

    // Tilted gold and emerald rings orbiting behind the portrait
    const halo = new THREE.Group();
    const rings = [
      { r: 3.1, color: GOLD, opacity: 0.55, tilt: 1.25, speed: 0.12 },
      { r: 3.9, color: BRIGHT, opacity: 0.35, tilt: 1.38, speed: -0.08 },
      { r: 4.8, color: GOLD, opacity: 0.2, tilt: 1.18, speed: 0.05 },
    ].map(({ r, color, opacity, tilt, speed }) => {
      const pivot = new THREE.Group();
      pivot.rotation.x = tilt;
      const mat = keep(new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
      const ring = new THREE.Mesh(keep(new THREE.TorusGeometry(r, 0.008, 6, 200)), mat);
      const bead = new THREE.Mesh(keep(new THREE.SphereGeometry(0.05, 12, 12)), mat);
      bead.position.x = r;
      ring.add(bead);
      pivot.add(ring);
      halo.add(pivot);
      return { ring, speed };
    });
    halo.position.set(0, 0.85, -3);
    scene.add(halo);

    // Mouse parallax
    const target = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const draw = () => {
      eased.x += (target.x - eased.x) * 0.04;
      eased.y += (target.y - eased.y) * 0.04;
      const scroll = reduced ? 0 : Math.min(window.scrollY / Math.max(el.clientHeight, 1), 1);
      camera.position.set(eased.x * 0.9, -eased.y * 0.45 + scroll * 1.6, 9);
      camera.lookAt(0, scroll * 0.4, -6);
      rings.forEach(({ ring, speed }, i) => {
        ring.rotation.z = time.value * speed + i * 2.1;
      });
      renderer.render(scene, camera);
    };

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      halo.scale.setScalar(Math.min(1, camera.aspect * 0.85) * 0.9);
      draw();
    };

    // Animate only while the hero is on screen, the tab is visible and the preloader is done
    const clock = new THREE.Timer();
    let visible = true;
    let ready = document.documentElement.dataset.ready === "1";
    const tick = (stamp: number) => {
      clock.update(stamp);
      time.value += Math.min(clock.getDelta(), 0.05);
      draw();
    };
    const sync = () => {
      const run = ready && visible && !document.hidden && !reduced;
      renderer.setAnimationLoop(run ? tick : null);
    };

    // Fade the whole backdrop in (about 1.2s) once the preloader has finished
    const outerEl = outer.current;
    const onReady = () => {
      ready = true;
      if (outerEl) outerEl.style.opacity = "1";
      sync();
    };
    if (reduced && outerEl) outerEl.style.transition = "none";

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const ro = new ResizeObserver(resize);

    time.value = 8; // Good-looking still frame for reduced motion
    resize();
    ro.observe(el);
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    if (!reduced) window.addEventListener("pointermove", onMove, { passive: true });
    if (ready) onReady();
    else window.addEventListener("preloader:done", onReady);

    return () => {
      renderer.setAnimationLoop(null);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("preloader:done", onReady);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={outer}
      aria-hidden="true"
      className={className}
      style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden", opacity: 0, transition: "opacity 1200ms ease-out" }}
    >
      <div ref={host} style={{ position: "absolute", inset: 0 }} />
      <div
        style={{
          position: "absolute",
          inset: "auto 0 0 0",
          height: "28%",
          background: "linear-gradient(to bottom, rgba(3,20,15,0), #03140F)",
        }}
      />
    </div>
  );
}
