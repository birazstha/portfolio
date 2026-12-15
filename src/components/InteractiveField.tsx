"use client";

import { useEffect, useRef } from "react";

interface Particle {
  // Current 3D position
  x: number;
  y: number;
  z: number;
  // Spring velocity from cursor repulsion & click impulses
  vx: number;
  vy: number;
  // Precomputed formation positions (normalized -1..1 space)
  // 0: Hero 3D orbital sphere / halo
  sx0: number;
  sy0: number;
  sz0: number;
  // 1: Work tilted architectural grid plane
  sx1: number;
  sy1: number;
  sz1: number;
  // 2: About flowing 3D wave ribbon
  sx2: number;
  sy2: number;
  sz2: number;
  // 3: Contact converging orbital cluster
  sx3: number;
  sy3: number;
  sz3: number;
  // Visual attributes
  size: number;
  angle: number;
  spin: number;
  phase: number;
  kind: "triangle" | "filled" | "dot";
  accent: boolean;
  orbitSpeed: number;
}

interface FloatingWireframe {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  accent: boolean;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

// Deterministic pseudo-random so SSR/re-mounts look consistently balanced
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildParticles(count: number): Particle[] {
  const rand = createRng(2026051);
  const particles: Particle[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const cols = Math.ceil(Math.sqrt(count * 1.4));
  const rows = Math.ceil(count / cols);

  for (let i = 0; i < count; i++) {
    const t = i / count;

    // Formation 0: Hero — Fibonacci 3D sphere + outer orbital halo framing portrait
    const isHalo = i % 5 === 0;
    let sx0: number;
    let sy0: number;
    let sz0: number;
    if (isHalo) {
      const a = rand() * Math.PI * 2;
      const r = 0.85 + rand() * 0.42;
      sx0 = Math.cos(a) * r;
      sy0 = (rand() - 0.5) * 0.34;
      sz0 = Math.sin(a) * r;
    } else {
      const y = 1 - (i / Math.max(1, count - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const shell = 0.72 + rand() * 0.16;
      sx0 = Math.cos(theta) * radiusAtY * shell;
      sy0 = y * shell * 0.86;
      sz0 = Math.sin(theta) * radiusAtY * shell;
    }

    // Formation 1: Work — Architectural tilted 3D lattice plane
    const col = i % cols;
    const row = Math.floor(i / cols);
    const u = cols > 1 ? col / (cols - 1) - 0.5 : 0;
    const v = rows > 1 ? row / (rows - 1) - 0.5 : 0;
    const sx1 = u * 2.15;
    const sy1 = v * 1.35 + Math.sin(u * 4.5 + v * 3) * 0.08;
    const sz1 = (u * 0.45 - v * 0.55) + (rand() - 0.5) * 0.18;

    // Formation 2: About — Twin flowing wave ribbon / helix
    const strand = i % 2 === 0 ? 1 : -1;
    const waveX = (t - 0.5) * 2.3;
    const waveAngle = t * Math.PI * 3.2;
    const sx2 = waveX;
    const sy2 =
      Math.sin(waveAngle) * 0.48 * strand + (rand() - 0.5) * 0.24;
    const sz2 = Math.cos(waveAngle) * 0.48 * strand + (rand() - 0.5) * 0.22;

    // Formation 3: Contact — Converging torus / orbital ring
    const ringA = t * Math.PI * 2 * 3;
    const tubeA = rand() * Math.PI * 2;
    const majorR = 0.78;
    const minorR = 0.24 + rand() * 0.1;
    const sx3 = (majorR + minorR * Math.cos(tubeA)) * Math.cos(ringA);
    const sy3 = (majorR + minorR * Math.cos(tubeA)) * Math.sin(ringA) * 0.76;
    const sz3 = minorR * Math.sin(tubeA);

    const kindRoll = rand();
    const kind: Particle["kind"] =
      kindRoll < 0.72 ? "triangle" : kindRoll < 0.86 ? "filled" : "dot";
    const accent = rand() < 0.24;

    particles.push({
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      sx0,
      sy0,
      sz0,
      sx1,
      sy1,
      sz1,
      sx2,
      sy2,
      sz2,
      sx3,
      sy3,
      sz3,
      size:
        kind === "dot"
          ? 1.6 + rand() * 1.6
          : 4.5 + rand() * (accent ? 6.5 : 5.5),
      angle: rand() * Math.PI * 2,
      spin: (rand() - 0.5) * 0.9,
      phase: rand() * Math.PI * 2,
      kind,
      accent,
      orbitSpeed: (rand() - 0.5) * 0.25,
    });
  }

  return particles;
}

function buildWireframes(count: number): FloatingWireframe[] {
  const rand = createRng(991173);
  const shapes: FloatingWireframe[] = [];
  for (let i = 0; i < count; i++) {
    shapes.push({
      x: rand(),
      y: rand(),
      vx: (rand() - 0.5) * 0.00018,
      vy: (rand() - 0.5) * 0.00016,
      size: 26 + rand() * 44,
      angle: rand() * Math.PI * 2,
      spin: (rand() - 0.5) * 0.22,
      accent: i % 3 === 0,
    });
  }
  return shapes;
}

function drawEquilateralTriangle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  angle: number,
) {
  ctx.beginPath();
  for (let k = 0; k < 3; k++) {
    const a = angle + (k * Math.PI * 2) / 3;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (k === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function InteractiveField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let reducedMotion = prefersReducedMotion.matches;

    let isDark = document.documentElement.classList.contains("dark");
    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains("dark");
      if (reducedMotion) renderFrame(0, 0);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const isMobile = width < 768;
    const particles = buildParticles(isMobile ? 140 : 250);
    const wireframes = buildWireframes(isMobile ? 5 : 9);

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
    };

    const pulse = {
      x: 0,
      y: 0,
      radius: 0,
      strength: 0,
    };

    let smoothScroll = getScrollProgress();
    let smoothParallaxX = 0;
    let smoothParallaxY = 0;

    function getScrollProgress(): number {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      return Math.max(0, Math.min(1, window.scrollY / maxScroll));
    }

    function resize() {
      if (!canvas || !ctx) return;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion) renderFrame(0, 0);
    }

    function onPointerMove(e: PointerEvent) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }

    function onPointerLeave() {
      pointer.active = false;
    }

    function onPointerDown(e: PointerEvent) {
      if (reducedMotion) return;
      pulse.x = e.clientX;
      pulse.y = e.clientY;
      pulse.radius = 20;
      pulse.strength = 1;
    }

    function renderFrame(timeSec: number, dt: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      const targetScroll = getScrollProgress();
      const scrollEase = dt > 0 ? 1 - Math.exp(-1.55 * dt) : 1;
      smoothScroll += (targetScroll - smoothScroll) * scrollEase;

      const targetParallaxX = pointer.active
        ? pointer.x / Math.max(1, width) - 0.5
        : 0;
      const targetParallaxY = pointer.active
        ? pointer.y / Math.max(1, height) - 0.5
        : 0;
      const parallaxEase = dt > 0 ? 1 - Math.exp(-2.2 * dt) : 1;
      smoothParallaxX += (targetParallaxX - smoothParallaxX) * parallaxEase;
      smoothParallaxY += (targetParallaxY - smoothParallaxY) * parallaxEase;

      // Determine active 3D scene blend (0 -> 1 -> 2 -> 3 across page scroll)
      const stageFloat = smoothScroll * 3;
      const stageIdx = Math.min(2, Math.floor(stageFloat));
      const stageT = smoothstep(stageFloat - stageIdx);

      // Update click shockwave pulse
      if (pulse.strength > 0.01) {
        pulse.radius += dt * 360;
        pulse.strength *= Math.pow(0.12, dt);
      } else {
        pulse.strength = 0;
      }

      // Draw subtle ambient background wireframe triangles
      for (const wf of wireframes) {
        if (dt > 0) {
          wf.x = (wf.x + wf.vx * (dt * 36) + 1.1) % 1.1;
          wf.y = (wf.y + wf.vy * (dt * 36) + 1.1) % 1.1;
          wf.angle += wf.spin * dt * 0.6;
        }
        const wx = (wf.x - 0.05) * width;
        const wy = (wf.y - 0.05) * height;
        drawEquilateralTriangle(ctx, wx, wy, wf.size, wf.angle);
        ctx.lineWidth = 1;
        if (wf.accent) {
          ctx.strokeStyle = isDark
            ? "rgba(237, 64, 59, 0.11)"
            : "rgba(237, 64, 59, 0.12)";
        } else {
          ctx.strokeStyle = isDark
            ? "rgba(244, 243, 240, 0.055)"
            : "rgba(14, 14, 14, 0.05)";
        }
        ctx.stroke();
      }

      // 3D rotation angles (calm continuous drift + smoothed pointer parallax)
      const rotY = timeSec * 0.11 + smoothParallaxX * 0.38;
      const rotX = Math.sin(timeSec * 0.09) * 0.16 + smoothParallaxY * 0.22;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const centerX = width * 0.5;
      const centerY = height * (smoothScroll < 0.18 ? 0.56 : 0.5);
      const scale = Math.min(width, height) * (width < 768 ? 0.44 : 0.46);
      const focal = 2.9;
      const repelRadius = width < 768 ? 115 : 165;

      // Track cursor-excited particles for subtle constellation links
      const excited: Array<{ x: number; y: number; accent: boolean; dist: number }> = [];

      for (const p of particles) {
        // Interpolate target 3D coordinates between adjacent scroll formations
        let tx: number;
        let ty: number;
        let tz: number;
        if (stageIdx === 0) {
          tx = lerp(p.sx0, p.sx1, stageT);
          ty = lerp(p.sy0, p.sy1, stageT);
          tz = lerp(p.sz0, p.sz1, stageT);
        } else if (stageIdx === 1) {
          tx = lerp(p.sx1, p.sx2, stageT);
          ty = lerp(p.sy1, p.sy2, stageT);
          tz = lerp(p.sz1, p.sz2, stageT);
        } else {
          tx = lerp(p.sx2, p.sx3, stageT);
          ty = lerp(p.sy2, p.sy3, stageT);
          tz = lerp(p.sz2, p.sz3, stageT);
        }

        // Gentle organic breathing drift
        const breath = Math.sin(timeSec * 0.55 + p.phase) * 0.024;
        tx += breath;
        ty += Math.cos(timeSec * 0.45 + p.phase) * 0.02;

        // Rotate in 3D
        const rx1 = tx * cosY - tz * sinY;
        const rz1 = tx * sinY + tz * cosY;
        const ry2 = ty * cosX - rz1 * sinX;
        const rz2 = ty * sinX + rz1 * cosX;

        const perspective = focal / (focal + rz2 + 1.25);
        const homeX = centerX + rx1 * scale * perspective;
        const homeY = centerY + ry2 * scale * perspective;

        // Spring physics on offset displacement
        if (dt > 0) {
          // Cursor repulsion field
          if (pointer.active) {
            const dx = homeX + p.x - pointer.x;
            const dy = homeY + p.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 0.1 && distSq < repelRadius * repelRadius) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / repelRadius) * (1 - dist / repelRadius);
              const push = force * 640 * dt;
              p.vx += (dx / dist) * push;
              p.vy += (dy / dist) * push;
              p.angle += p.spin * dt * 1.4;
            }
          }

          // Click expanding shockwave ring
          if (pulse.strength > 0.02) {
            const dx = homeX + p.x - pulse.x;
            const dy = homeY + p.y - pulse.y;
            const dist = Math.hypot(dx, dy);
            const band = Math.abs(dist - pulse.radius);
            if (dist > 1 && band < 70) {
              const wave = (1 - band / 70) * pulse.strength * 520 * dt;
              p.vx += (dx / dist) * wave;
              p.vy += (dy / dist) * wave;
            }
          }

          // Spring back toward 0 displacement
          const springK = 4.2;
          const damping = Math.pow(0.14, dt);
          p.vx += -p.x * springK * dt;
          p.vy += -p.y * springK * dt;
          p.vx *= damping;
          p.vy *= damping;
          p.x += p.vx * dt * 8.5;
          p.y += p.vy * dt * 8.5;
          const disp = Math.hypot(p.x, p.y);
          if (disp > 140) {
            const k = 140 / disp;
            p.x *= k;
            p.y *= k;
          }
          p.angle += p.spin * dt * 0.55;
        }

        const screenX = homeX + p.x;
        const screenY = homeY + p.y;

        if (
          screenX < -40 ||
          screenX > width + 40 ||
          screenY < -40 ||
          screenY > height + 40
        ) {
          continue;
        }

        // Depth-based scale & opacity (front triangles crisper, back softer)
        const depthAlpha = Math.max(0.14, Math.min(1, (perspective - 0.45) * 1.45));
        const r = p.size * perspective;

        // Check proximity to pointer for subtle highlight + connection lines
        let cursorBoost = 0;
        if (pointer.active) {
          const dist = Math.hypot(screenX - pointer.x, screenY - pointer.y);
          if (dist < repelRadius * 1.25) {
            cursorBoost = 1 - dist / (repelRadius * 1.25);
            if (excited.length < 36) {
              excited.push({ x: screenX, y: screenY, accent: p.accent, dist });
            }
          }
        }

        const baseAlpha = p.accent
          ? isDark
            ? 0.62
            : 0.56
          : isDark
            ? 0.32
            : 0.24;
        const alpha = Math.min(0.95, (baseAlpha + cursorBoost * 0.38) * depthAlpha);

        const color = p.accent
          ? `rgba(237, 64, 59, ${alpha.toFixed(3)})`
          : isDark
            ? `rgba(244, 243, 240, ${alpha.toFixed(3)})`
            : `rgba(18, 18, 18, ${alpha.toFixed(3)})`;

        if (p.kind === "dot") {
          ctx.beginPath();
          ctx.arc(screenX, screenY, Math.max(1, r), 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        } else if (p.kind === "filled") {
          drawEquilateralTriangle(ctx, screenX, screenY, r * 0.78, p.angle);
          ctx.fillStyle = color;
          ctx.fill();
        } else {
          drawEquilateralTriangle(ctx, screenX, screenY, r, p.angle);
          ctx.lineWidth = p.accent ? 1.25 : 1;
          ctx.strokeStyle = color;
          ctx.stroke();
        }
      }

      // Draw whisper-thin geometric mesh edges between cursor-excited triangles
      if (excited.length > 1) {
        const maxLinkDist = 105;
        ctx.lineWidth = 0.85;
        for (let i = 0; i < excited.length; i++) {
          for (let j = i + 1; j < excited.length; j++) {
            const a = excited[i];
            const b = excited[j];
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < maxLinkDist) {
              const linkAlpha = (1 - d / maxLinkDist) * (isDark ? 0.24 : 0.18);
              ctx.strokeStyle =
                a.accent || b.accent
                  ? `rgba(237, 64, 59, ${linkAlpha.toFixed(3)})`
                  : isDark
                    ? `rgba(244, 243, 240, ${linkAlpha.toFixed(3)})`
                    : `rgba(14, 14, 14, ${linkAlpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }
    }

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    function tick(now: number) {
      if (document.hidden || reducedMotion) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      renderFrame((now - startTime) / 1000, dt);
      rafId = window.requestAnimationFrame(tick);
    }

    function startLoop() {
      if (reducedMotion || document.hidden || rafId) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }

    function onVisibilityChange() {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startLoop();
      }
    }

    function onMotionPrefChange(e: MediaQueryListEvent) {
      reducedMotion = e.matches;
      if (reducedMotion) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        renderFrame(0, 0);
      } else {
        startLoop();
      }
    }

    resize();
    if (reducedMotion) {
      renderFrame(0, 0);
    } else {
      startLoop();
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    prefersReducedMotion.addEventListener("change", onMotionPrefChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      prefersReducedMotion.removeEventListener("change", onMotionPrefChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none"
    />
  );
}
