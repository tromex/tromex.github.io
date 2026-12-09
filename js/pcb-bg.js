(() => {
  const canvas = document.getElementById("pcb-bg");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function mulberry32(seed) {
    return function () {
      let t = (seed += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function polylineLengths(pts) {
    const segs = [];
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const dx = pts[i + 1].x - pts[i].x;
      const dy = pts[i + 1].y - pts[i].y;
      const len = Math.hypot(dx, dy);
      segs.push({ x1: pts[i].x, y1: pts[i].y, x2: pts[i + 1].x, y2: pts[i + 1].y, len, start: total });
      total += len;
    }
    return { segs, total };
  }

  function samplePolyline(poly, dist) {
    const d = Math.max(0, Math.min(poly.total, dist));
    for (const s of poly.segs) {
      if (d <= s.start + s.len || s === poly.segs[poly.segs.length - 1]) {
        const t = s.len > 0 ? (d - s.start) / s.len : 0;
        return { x: s.x1 + (s.x2 - s.x1) * t, y: s.y1 + (s.y2 - s.y1) * t };
      }
    }
    return { x: 0, y: 0 };
  }

  function route45(x0, y0, x1, y1, splitRatio, horizFirst) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);
    const pts = [{ x: x0, y: y0 }];
    if (adx < 4 || ady < 4) {
      pts.push({ x: x1, y: y1 });
      return pts;
    }
    const diag = Math.min(adx, ady) * 0.72;
    const sx = Math.sign(dx);
    const sy = Math.sign(dy);
    if (horizFirst) {
      const pre = (adx - diag) * splitRatio;
      const p1 = { x: x0 + sx * pre, y: y0 };
      const p2 = { x: p1.x + sx * diag, y: p1.y + sy * diag };
      const p3 = { x: x1, y: p2.y };
      pts.push(p1, p2);
      if (Math.abs(p3.x - p2.x) > 2) pts.push(p3);
      pts.push({ x: x1, y: y1 });
    } else {
      const pre = (ady - diag) * splitRatio;
      const p1 = { x: x0, y: y0 + sy * pre };
      const p2 = { x: p1.x + sx * diag, y: p1.y + sy * diag };
      const p3 = { x: p2.x, y: y1 };
      pts.push(p1, p2);
      if (Math.abs(p3.y - p2.y) > 2) pts.push(p3);
      pts.push({ x: x1, y: y1 });
    }
    return pts;
  }

  function getPalette() {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    if (isLight) {
      return {
        bg: "#f8fafc",
        bgRgb: "248, 250, 252",
        trace: "rgba(148, 163, 184, 0.34)",
        traceAccent: "rgba(2, 132, 199, 0.22)",
        viaFill: "#f8fafc",
        viaStroke: "rgba(2, 132, 199, 0.32)",
        coreDot: "#0284c7",
      };
    }
    return {
      bg: "#070b14",
      bgRgb: "7, 11, 20",
      trace: "rgba(51, 65, 85, 0.44)",
      traceAccent: "rgba(56, 189, 248, 0.20)",
      viaFill: "#070b14",
      viaStroke: "rgba(56, 189, 248, 0.28)",
      coreDot: "#e0f2fe",
    };
  }

  let width = 0;
  let height = 0;
  let scene = null;

  function buildScene() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rand = mulberry32(104729);
    const cx = width * 0.5;
    const cy = height * 0.5;
    const traces = [];
    const vias = [];
    const pulses = [];

    const busCount = 28;
    for (let i = 0; i < busCount; i++) {
      const angle = (i / busCount) * Math.PI * 2 + (rand() - 0.5) * 0.08;
      const startR = 64 + (i % 3) * 14;
      const x0 = cx + Math.cos(angle) * startR;
      const y0 = cy + Math.sin(angle) * startR;
      const reach = Math.max(width, height) * 0.65;
      const x1 = cx + Math.cos(angle) * reach;
      const y1 = cy + Math.sin(angle) * reach;
      const horizFirst = Math.abs(Math.cos(angle)) > Math.abs(Math.sin(angle));
      const pts = route45(x0, y0, x1, y1, 0.28 + rand() * 0.35, horizFirst);
      const poly = polylineLengths(pts);
      const isAccent = i % 4 === 0;
      traces.push({ pts, poly, width: isAccent ? 1.8 : 1.15, accent: isAccent });

      for (let v = 1; v < pts.length - 1; v++) {
        if (rand() > 0.35) vias.push({ x: pts[v].x, y: pts[v].y, r: 3.2 });
      }

      if (i % 2 === 0) {
        pulses.push({
          traceIdx: traces.length - 1,
          dist: rand() * (poly.total + 160) - 80,
          speed: 22 + rand() * 20,
          color: i % 6 === 0 ? "#34d399" : "#38bdf8",
          radius: isAccent ? 2.6 : 2.0,
          tail: 24,
        });
      }
    }

    scene = { traces, vias, pulses };
  }

  function drawCenterDimScrim(pal) {
    const colW = Math.min(1020, width - 48);
    const left = (width - colW) * 0.5;
    const right = left + colW;
    const feather = 48;

    const grad = ctx.createLinearGradient(0, 0, width, 0);
    const l0 = Math.max(0, (left - feather) / width);
    const l1 = Math.max(0, (left + 12) / width);
    const r0 = Math.min(1, (right - 12) / width);
    const r1 = Math.min(1, (right + feather) / width);

    grad.addColorStop(0, `rgba(${pal.bgRgb}, 0)`);
    grad.addColorStop(l0, `rgba(${pal.bgRgb}, 0)`);
    grad.addColorStop(l1, `rgba(${pal.bgRgb}, 0.85)`);
    grad.addColorStop(r0, `rgba(${pal.bgRgb}, 0.85)`);
    grad.addColorStop(r1, `rgba(${pal.bgRgb}, 0)`);
    grad.addColorStop(1, `rgba(${pal.bgRgb}, 0)`);

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  let lastTime = performance.now();
  function render(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!scene) {
      requestAnimationFrame(render);
      return;
    }

    const pal = getPalette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    for (const t of scene.traces) {
      ctx.beginPath();
      t.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.strokeStyle = t.accent ? pal.traceAccent : pal.trace;
      ctx.lineWidth = t.width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
    }

    for (const v of scene.vias) {
      ctx.beginPath();
      ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2);
      ctx.fillStyle = pal.viaFill;
      ctx.fill();
      ctx.strokeStyle = pal.viaStroke;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    if (!reducedMotion) {
      for (const p of scene.pulses) {
        const trace = scene.traces[p.traceIdx];
        p.dist += p.speed * dt;
        if (p.dist > trace.poly.total + 90) {
          p.dist = -60;
        }

        const steps = 7;
        for (let s = steps; s >= 1; s--) {
          const d = p.dist - (s / steps) * p.tail;
          if (d < 0 || d > trace.poly.total) continue;
          const pt = samplePolyline(trace.poly, d);
          const alpha = (1 - s / (steps + 1)) * 0.24;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, p.radius * (1 - (s / steps) * 0.55), 0, Math.PI * 2);
          ctx.fillStyle =
            p.color === "#34d399"
              ? `rgba(52, 211, 153, ${alpha})`
              : `rgba(56, 189, 248, ${alpha})`;
          ctx.fill();
        }

        if (p.dist >= 0 && p.dist <= trace.poly.total) {
          const head = samplePolyline(trace.poly, p.dist);
          const grad = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, p.radius * 5);
          grad.addColorStop(0, p.color);
          grad.addColorStop(
            0.35,
            p.color === "#34d399" ? "rgba(52, 211, 153, 0.32)" : "rgba(56, 189, 248, 0.32)"
          );
          grad.addColorStop(1, "rgba(56, 189, 248, 0)");
          ctx.beginPath();
          ctx.arc(head.x, head.y, p.radius * 5, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(head.x, head.y, p.radius * 0.78, 0, Math.PI * 2);
          ctx.fillStyle = pal.coreDot;
          ctx.fill();
        }
      }
    }

    drawCenterDimScrim(pal);

    if (!reducedMotion) {
      requestAnimationFrame(render);
    }
  }

  window.addEventListener("resize", () => {
    buildScene();
    if (reducedMotion) render(performance.now());
  });

  const observer = new MutationObserver(() => {
    if (reducedMotion) render(performance.now());
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  buildScene();
  requestAnimationFrame(render);
})();
