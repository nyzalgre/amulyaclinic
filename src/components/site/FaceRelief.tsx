"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { art } from "@/content/art";

/** An area of the face in depth-map coordinates (0–1, y measured from the top). */
export type ReliefArea = { x: number; y: number; rx: number; ry: number; mirror?: boolean };

const VERT = /* glsl */ `
  uniform sampler2D uDepth;
  uniform float uAmp;
  varying vec2 vUv;
  varying float vH;
  varying vec3 vPos;
  void main() {
    vUv = uv;
    float h = texture2D(uDepth, uv).r;
    vH = h;
    vec3 p = position;
    p.z += h * uAmp;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vPos = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const FRAG = /* glsl */ `
  uniform vec4 uHot;       // x, y (uv space), rx, ry
  uniform float uHotMix;   // 0..1 strength of the highlight
  uniform float uMirror;   // 1 = highlight both sides of the face
  uniform float uTime;
  uniform vec3 uInk;
  uniform vec3 uLagoon;
  uniform vec3 uPorcelain;
  varying vec2 vUv;
  varying float vH;
  varying vec3 vPos;

  float aaLine(float v, float w) { return 1.0 - smoothstep(0.0, w, abs(v)); }

  void main() {
    if (vH < 0.03) discard;
    vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
    vec3 key = normalize(vec3(-0.55, 0.65, 0.9));
    vec3 fill = normalize(vec3(0.8, -0.2, 0.6));
    float diff = max(dot(n, key), 0.0);
    float soft = max(dot(n, fill), 0.0) * 0.25;
    float cavity = smoothstep(0.05, 0.7, vH);
    vec3 shadow = mix(uInk, uPorcelain, 0.55);
    vec3 col = mix(shadow, uPorcelain, clamp(diff * 0.85 + soft + 0.12, 0.0, 1.0));
    col = mix(col * 0.92, col, cavity);

    // Topographic contour lines (the surgeon's measuring marks)
    float bands = vH * 17.0;
    float contour = aaLine(fract(bands - 0.5) - 0.5, fwidth(bands) * 1.1);
    col = mix(col, uLagoon, contour * 0.16 * smoothstep(0.06, 0.2, vH));

    // Highlighted area: tinted wash + a marching dashed ellipse
    vec2 p = mix(vUv, vec2(0.5 + abs(vUv.x - 0.5), vUv.y), uMirror);
    vec2 d = (p - uHot.xy) / uHot.zw;
    float r = length(d);
    float inside = 1.0 - smoothstep(0.75, 1.0, r);
    col = mix(col, mix(col, uLagoon, 0.28), inside * uHotMix);
    col = mix(col, uLagoon, contour * 0.5 * inside * uHotMix);
    float ang = atan(d.y, d.x);
    float dash = step(0.5, fract(ang / 6.2831853 * 34.0 - uTime * 0.25));
    float ring = aaLine(r - 1.0, fwidth(r) * 1.6) * dash;
    col = mix(col, uLagoon * 0.9, ring * uHotMix);

    float alpha = smoothstep(0.03, 0.09, vH);
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * Bas-relief of a sculpted face rendered from a depth map, with contour lines and a
 * highlighted area that follows the selection. Loads three.js only when the frame
 * nears the viewport; falls back to a still photograph without WebGL.
 */
export function FaceRelief({ area, className }: { area: ReliefArea; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef(area);
  const [ready, setReady] = useState(false);
  const kickRef = useRef<() => void>(() => {});

  useEffect(() => {
    areaRef.current = area;
    kickRef.current();
  }, [area]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let cleanup = () => {};
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const start = async () => {
      const probe = document.createElement("canvas");
      if (!probe.getContext("webgl2") && !probe.getContext("webgl")) return;
      const THREE = await import("three");
      if (disposed) return;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, (navigator.hardwareConcurrency ?? 4) <= 2 ? 1 : 1.75));
      renderer.setClearColor(0x000000, 0);
      const canvas = renderer.domElement;
      canvas.setAttribute("aria-hidden", "true");
      canvas.className = "absolute inset-0 size-full";
      host.appendChild(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
      camera.position.set(0, 0, 4.6);

      const depth = await new THREE.TextureLoader().loadAsync("/images/relief/face-depth.png");
      if (disposed) { renderer.dispose(); return; }
      depth.minFilter = THREE.LinearFilter;
      depth.magFilter = THREE.LinearFilter;
      depth.generateMipmaps = false;

      const a0 = areaRef.current;
      const uniforms = {
        uDepth: { value: depth },
        uAmp: { value: 0.62 },
        uHot: { value: new THREE.Vector4(a0.x, 1 - a0.y, a0.rx, a0.ry) },
        uHotMix: { value: 1 },
        uMirror: { value: a0.mirror ? 1 : 0 },
        uTime: { value: 0 },
        uInk: { value: new THREE.Color("#0d2a30") },
        uLagoon: { value: new THREE.Color("#22a9c1") },
        uPorcelain: { value: new THREE.Color("#f7fbfb") },
      };
      const material = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true });
      const geometry = new THREE.PlaneGeometry(2, 2, 160, 160);
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      const resize = () => {
        const { width, height } = host.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        // keep the whole face in frame on narrow and wide frames
        camera.position.z = width / height < 0.9 ? 4.6 / (width / height) * 0.88 : 4.6;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);

      const pointer = { x: 0, y: 0 };
      const onMove = (e: PointerEvent) => {
        const r = host.getBoundingClientRect();
        pointer.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
        pointer.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
        kickRef.current();
      };
      const onLeave = () => { pointer.x = 0; pointer.y = 0; kickRef.current(); };
      if (!reduce) {
        host.addEventListener("pointermove", onMove);
        host.addEventListener("pointerleave", onLeave);
      }

      let raf = 0;
      let visible = true;
      let last = 0;
      let settleUntil = 0;
      const rot = { x: 0, y: 0 };
      const hot = uniforms.uHot.value;

      const frame = (t: number) => {
        raf = 0;
        if (!visible || disposed) return;
        if (t - last < 30) { raf = requestAnimationFrame(frame); return; }
        last = t;
        const a = areaRef.current;
        const m = uniforms.uMirror;
        const mirrorTarget = a.mirror ? 1 : 0;
        if (m.value !== mirrorTarget) {
          // fade the highlight out, switch mode, fade back in
          uniforms.uHotMix.value += (0 - uniforms.uHotMix.value) * 0.3;
          if (uniforms.uHotMix.value < 0.05) m.value = mirrorTarget;
        } else {
          uniforms.uHotMix.value += (1 - uniforms.uHotMix.value) * 0.15;
        }
        // ease the highlight toward the selected area
        hot.x += (a.x - hot.x) * 0.12;
        hot.y += (1 - a.y - hot.y) * 0.12;
        hot.z += (a.rx - hot.z) * 0.12;
        hot.w += (a.ry - hot.w) * 0.12;
        const ty = (a.mirror ? 0 : (a.x - 0.5) * -0.9) + pointer.x * 0.22;
        const tx = (a.y - 0.5) * 0.35 + pointer.y * 0.14;
        rot.y += (ty - rot.y) * 0.06;
        rot.x += (tx - rot.x) * 0.06;
        mesh.rotation.set(rot.x, rot.y, 0);
        uniforms.uTime.value = reduce ? 0 : t / 1000;
        renderer.render(scene, camera);
        const moving = Math.abs(ty - rot.y) + Math.abs(tx - rot.x) + Math.abs(a.x - hot.x) + Math.abs(1 - a.y - hot.y) + Math.abs(1 - uniforms.uHotMix.value) > 0.0015;
        // Render on demand only: while easing toward a new area, following the pointer, or briefly after.
        if (moving || t < settleUntil) raf = requestAnimationFrame(frame);
      };
      kickRef.current = () => {
        settleUntil = performance.now() + 1200;
        if (!raf && visible) raf = requestAnimationFrame(frame);
      };
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) kickRef.current();
      });
      io.observe(host);
      kickRef.current();
      requestAnimationFrame(() => setReady(true));

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerleave", onLeave);
        geometry.dispose();
        material.dispose();
        depth.dispose();
        renderer.dispose();
        canvas.remove();
      };
    };

    // Load only when the frame is about to be seen
    const gate = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { gate.disconnect(); start().catch(() => {}); }
    }, { rootMargin: "300px" });
    gate.observe(host);
    return () => { disposed = true; gate.disconnect(); cleanup(); };
  }, []);

  return (
    <div ref={hostRef} className={className ?? "relative"}>
      <Image
        src={art.face.src}
        alt=""
        fill
        sizes="(min-width: 1024px) 45vw, 90vw"
        className={`rounded-[var(--radius-card)] object-cover transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}
      />
    </div>
  );
}
