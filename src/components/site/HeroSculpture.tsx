"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Subtle 3D abstract form behind the hero portrait: a slowly breathing, softly lit
 * sculptural shape in bronze/champagne tones. Three.js is loaded lazily after the page
 * is idle and only when the element is visible; a static SVG is shown before that,
 * for reduced-motion users, and when WebGL is unavailable.
 */
export function HeroSculpture({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(max-width: 639px)").matches) return; // keep phones light
    let disposed = false;
    let cleanup: (() => void) | undefined;

    const start = async () => {
      const [THREE, { mergeVertices }] = await Promise.all([
        import("three"),
        import("three/examples/jsm/utils/BufferGeometryUtils.js"),
      ]);
      if (disposed) return;
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
      if (!gl) return;

      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
      camera.position.set(0, 0, 7.4);

      const ico = new THREE.IcosahedronGeometry(1.75, 48);
      ico.deleteAttribute("normal");
      ico.deleteAttribute("uv");
      const geo = mergeVertices(ico); // indexed → smooth shading
      ico.dispose();
      geo.computeVertexNormals();
      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#c9a97a"), roughness: 0.55, metalness: 0.35, clearcoat: 0.35, clearcoatRoughness: 0.6, sheen: 0.4,
        sheenColor: new THREE.Color("#efe3cf"),
      });
      // Displacement runs on the GPU (vertex shader) so the main thread stays free.
      const uniforms = { uTime: { value: 0 } };
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = uniforms.uTime;
        shader.vertexShader = shader.vertexShader
          .replace(
            "#include <common>",
            `#include <common>
            uniform float uTime;
            float field(vec3 n) {
              return 0.16 * sin(n.x * 2.6 + uTime * 0.55) * cos(n.y * 2.2 + uTime * 0.4) + 0.07 * sin(n.z * 4.1 - uTime * 0.7);
            }
            vec3 displaced(vec3 p) { vec3 n = normalize(p); return p + n * field(n); }`,
          )
          .replace(
            "#include <beginnormal_vertex>",
            `vec3 tang = normalize(cross(normal, abs(normal.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
            vec3 bitang = normalize(cross(normal, tang));
            float eps = 0.01;
            vec3 p0 = displaced(position);
            vec3 p1 = displaced(position + tang * eps);
            vec3 p2 = displaced(position + bitang * eps);
            vec3 objectNormal = normalize(cross(p1 - p0, p2 - p0));
            #ifdef USE_TANGENT
              vec3 objectTangent = vec3(tangent.xyz);
            #endif`,
          )
          .replace("#include <begin_vertex>", "vec3 transformed = displaced(position);");
      };
      const mesh = new THREE.Mesh(geo, mat);
      scene.add(mesh);
      scene.add(new THREE.HemisphereLight("#f6f1e8", "#10302a", 1.3));
      const key = new THREE.DirectionalLight("#fff4e2", 2.4);
      key.position.set(3, 4, 5);
      scene.add(key);
      const rim = new THREE.DirectionalLight("#9fbfb5", 1.6);
      rim.position.set(-4, -2, -3);
      scene.add(rim);

      const resize = () => {
        const { width, height } = el.getBoundingClientRect();
        renderer.setSize(width, height, false);
        camera.aspect = width / Math.max(height, 1);
        camera.updateProjectionMatrix();
      };
      resize();
      el.appendChild(canvas);
      canvas.className = "absolute inset-0 h-full w-full";
      setLive(true);

      let raf = 0;
      let visible = true;
      let pointerX = 0;
      let pointerY = 0;
      let last = 0;
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); });
      io.observe(el);
      const onPointer = (e: PointerEvent) => {
        pointerX = (e.clientX / window.innerWidth - 0.5) * 0.6;
        pointerY = (e.clientY / window.innerHeight - 0.5) * 0.4;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("resize", resize);
      const t0 = performance.now();

      function loop() {
        if (!visible || disposed) return;
        const now = performance.now();
        if (now - last < 1000 / 40) { raf = requestAnimationFrame(loop); return; } // ~40 fps is plenty for a slow form
        last = now;
        uniforms.uTime.value = (now - t0) / 1000;
        mesh.rotation.y += (pointerX - mesh.rotation.y * 0.2) * 0.02 + 0.0015;
        mesh.rotation.x += (pointerY - mesh.rotation.x) * 0.02;
        renderer.render(scene, camera);
        raf = requestAnimationFrame(loop);
      }
      loop();

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("resize", resize);
        geo.dispose();
        mat.dispose();
        renderer.dispose();
        canvas.remove();
      };
    };

    const idle = (cb: () => void) =>
      typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(cb, { timeout: 2500 }) : setTimeout(cb, 1200);
    idle(() => void start());
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return (
    <div ref={host} className={`pointer-events-none relative ${className ?? ""}`} aria-hidden>
      {/* Static fallback — also the first paint */}
      <svg
        viewBox="0 0 400 400"
        className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${live ? "opacity-0" : "opacity-100"}`}
      >
        <defs>
          <radialGradient id="sculpt" cx="38%" cy="32%" r="70%">
            <stop offset="0" stopColor="#f3e7d2" />
            <stop offset="0.45" stopColor="#c9a97a" />
            <stop offset="1" stopColor="#7d5a36" />
          </radialGradient>
        </defs>
        <path
          fill="url(#sculpt)"
          d="M206 58c58 4 112 44 128 102 17 61-14 118-57 152-45 36-111 48-160 15-48-33-70-95-55-152 15-58 79-121 144-117Z"
        />
      </svg>
    </div>
  );
}
