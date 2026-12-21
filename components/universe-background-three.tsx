"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createAnimationLoop } from "@/lib/animation-loop";
import { particleProgress } from "@/lib/portfolio-navigation";
import type { ScenePhase } from "@/lib/site-content";

type UniverseBackgroundThreeProps = {
  mode: "desktop" | "mobile";
  phase: ScenePhase;
  returnStart?: number;
  onReady?: (ready: boolean) => void;
};

// Each vertex stores ribbon coordinates and a seed. Animation stays on the GPU,
// including pointer displacement, the inward spiral and the outward scatter.
const vertex = `
  uniform float clockTime;
  uniform float pull;
  uniform float burst;
  uniform float scale;
  uniform float aspect;
  uniform vec2 pointer;
  varying vec3 tint;
  varying float strength;

  void main() {
    float seed = position.z;
    float rand = fract(seed * 123.45);
    float speed = fract(seed * 456.78);
    float shine = fract(seed * 783.04);
    float mobile = 1.0 - smoothstep(.62, 1.1, aspect);
    float u = position.x + clockTime * (.128 + .042 * speed);
    float v = position.y;
    float angle = .5 * u + .94 + .23 * clockTime;
    float fold = cos(angle);
    float depth = sin(angle) * v;
    float grain = (rand - .5) * .012;
    float width = (.26 + .058 * sin(3. * u + clockTime * .44));
    float radius = 1. + width * (fold * v + grain);
    radius += .052 * sin(3. * u + clockTime * .35) + .026 * cos(5. * u - clockTime * .47);
    float z = .29 * sin(u-.3) + .31 * depth;
    vec2 pos = vec2(radius * cos(u), radius * sin(u));
    pos.y += .12 * depth + .27 * pos.x;
    pos *= vec2(mix(.75, .98, mobile), mix(.64, .59, mobile));
    pos *= 1. + z * .16;
    vec2 delta = (pos - pointer) * vec2(aspect, 1.);
    float force = exp(-dot(delta,delta) * 23.);
    pos += force * (pos-pointer) * (1.35 + rand);
    z += force * .22;

    vec3 copper = mix(vec3(.84,.41,.18),vec3(1.,.87,.68),rand);
    vec3 steel = mix(vec3(.19,.43,.88),vec3(.8,.91,1.),rand);
    float warm = smoothstep(-.76, .65, -cos(u+.53) + .48 * v * fold + .37 * (shine-.5));
    tint = mix(steel,copper,warm);
    float ridge = smoothstep(.93,1.,abs(v));
    float glow = pow(shine,5.);
    strength = (.21 + .44 * rand + .37 * ridge + glow) * (.93 + .54*z);
    float size = 1.45 + 1.3*rand + 2.75*glow + ridge + z;
    if (v > 4.) {
      // Sparse, distant dust gives the moving strip a fixed frame of reference.
      pos = vec2(2.1 * fract(position.x) - 1.05, 2.1 * speed - 1.05);
      pos += .011 * vec2(cos(u),sin(u));
      size = 1.4 + 3.4*glow;
      strength = (.14 + .61*glow) * (.76 + .24*sin(clockTime + seed*77.));
    }
    if (pull > 0.) {
      float k = clamp(pull * pull * (1. + .21*speed),0.,1.);
      float twist = (1.9 + rand * 1.4) * k;
      pos = mat2(cos(twist),sin(twist),-sin(twist),cos(twist)) * pos;
      pos += sin(pull * 3.14159) * .19 * vec2(sin(seed*723.),cos(seed*493.));
      pos *= 1. - k;
      strength *= 1. + 1.6*k;
    }
    if (burst > 0.) {
      float a = seed * 958.7 + .29 * sin(seed*39.) * burst;
      float travel = 1. - pow(1.-burst, 2.2);
      float distanceOut = travel * (.18 + 3.35 * speed * speed);
      pos = vec2(cos(a) / aspect,sin(a)) * distanceOut;
      pos += .21 * travel * vec2(sin(rand*83.), cos(shine*313.));
      tint = mix(tint,vec3(1.,.81,.58),.36);
      size *= .7 + 2.7 * pow(shine,11.) * travel;
      strength *= (1. - burst);
    }
    gl_PointSize = max(1.,size * scale);
    gl_Position = vec4(pos,0.,1.);
  }
`;

const fragment = `
  varying vec3 tint;
  varying float strength;
  void main() {
    vec2 point = gl_PointCoord * 2. - 1.;
    float r2 = dot(point,point);
    float alpha = exp(-r2 * 9.5) + .12 * max(0.,1.-r2);
    gl_FragColor = vec4(tint, alpha * strength);
  }
`;

function particles(mobile: boolean) {
  const count = mobile ? 21000 : 62000;
  const coords = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const u = Math.random();
    const v = Math.random() * 2 - 1;
    coords[3*i] = u * Math.PI * 2;
    // Distinct flowing strands interspersed with a softer field of particles.
    coords[3*i+1] = i % 19 === 0 ? 5 : i % 3 ? Math.round(v * 21) / 21 : v * (i % 11 ? 1 : 1.55);
    coords[3*i+2] = Math.random();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(coords, 3));
  return geometry;
}

export function UniverseBackgroundThree({ mode, phase, onReady, returnStart }: UniverseBackgroundThreeProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const syncPlaybackRef = useRef<(() => void) | null>(null);
  const phaseRef = useRef(phase);
  const phaseStart = useRef(0);
  useEffect(() => {
    phaseRef.current = phase;
    // A cold dynamic import can take a few frames. Stay in step with the cards.
    phaseStart.current = phase === "reform" && returnStart != null ? returnStart : performance.now();
    syncPlaybackRef.current?.();
  }, [phase, returnStart]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = mode === "mobile";
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    } catch {
      onReady?.(false);
      return;
    }
    const canvas = renderer.domElement;
    host.appendChild(canvas);
    const scene = new THREE.Scene();
    const camera = new THREE.Camera();
    const geometry = particles(mobile);
    const pointer = new THREE.Vector2(9, 9);
    const uniforms = {
      clockTime: { value: 0 }, aspect: { value: 1 }, scale: { value: 1 },
      pull: { value: 0 }, burst: { value: 0 }, pointer: { value: pointer.clone() },
    };
    const material = new THREE.ShaderMaterial({
      uniforms, vertexShader: vertex, fragmentShader: fragment,
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);
    let previous = 0;
    let ready = false;
    const animate = (timestamp: number) => {
      const elapsed = Math.max(0, timestamp - phaseStart.current);
      const dt = previous ? Math.min(.05, (timestamp - previous) * .001) : 0;
      previous = timestamp;
      uniforms.clockTime.value += dt;
      uniforms.pointer.value.lerp(pointer, 1 - Math.exp(-dt * 12));
      const progress = particleProgress(phaseRef.current, elapsed);
      uniforms.pull.value = progress.pull;
      uniforms.burst.value = progress.burst;
      renderer.render(scene, camera);
      if (!ready) {
        ready = true;
        onReady?.(true);
      }
    };
    const loop = createAnimationLoop(animate);
    const sync = () => {
      loop.stop();
      previous = 0;
      if (document.hidden || phaseRef.current === "nebula") return;
      if (media.matches) animate(0);
      else loop.start();
    };
    const lost = () => {
      loop.stop();
      ready = false;
      onReady?.(false);
    };
    const resize = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio, mobile ? 1.6 : 1.8);
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      uniforms.aspect.value = w / Math.max(1,h);
      uniforms.scale.value = ratio * Math.max(.86, Math.min(1.4, h / 820));
      if (media.matches) sync();
    };
    const move = (e: PointerEvent) => {
      pointer.set(2 * e.clientX / window.innerWidth - 1, 1 - 2 * e.clientY / window.innerHeight);
    };
    const leave = () => pointer.set(9,9);
    syncPlaybackRef.current = sync;
    resize();
    if (!media.matches) sync();
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", sync);
    media.addEventListener("change", sync);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", sync);

    return () => {
      loop.stop();
      syncPlaybackRef.current = null;
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", sync);
      media.removeEventListener("change", sync);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", sync);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [mode, onReady]);

  return <div ref={hostRef} className="universe-layer" />;
}
