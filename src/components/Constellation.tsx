import { useEffect, useRef } from "react";

/** Fundo de constelação animado — identidade visual da IA da Sabrine Beauty. */
export function ConstellationBg({
  className = "",
  density = 1,
  tone = "dark",
}: {
  className?: string;
  density?: number;
  /** "light" usa traços dourado-escuros, visíveis sobre fundo claro. */
  tone?: "dark" | "light";
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let w = 0,
      h = 0,
      raf = 0;
    type P = { x: number; y: number; vx: number; vy: number; r: number; pink: boolean };
    let pts: P[] = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(((w * h) / 14000) * density);
      pts = Array.from({ length: Math.max(24, Math.min(n, 140)) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        r: Math.random() * 1.6 + 0.6,
        pink: Math.random() < 0.12,
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const max = 120;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i]!;
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j]!;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < max) {
            ctx.strokeStyle =
              tone === "light"
                ? `rgba(139,105,85,${(1 - d / max) * 0.22})`
                : `rgba(200,164,106,${(1 - d / max) * 0.28})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      for (const p of pts) {
        ctx.fillStyle = p.pink
          ? "rgba(255,79,123,.85)"
          : tone === "light"
            ? "rgba(139,105,85,.55)"
            : "rgba(232,210,170,.8)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        if (!reduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
        }
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    resize();
    draw();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) draw();
    });
    ro.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [density, tone]);
  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}

/** Mascote da IA: monograma SB dentro de uma constelação. */
export function ConstellationAvatar({
  size = 48,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const pts: [number, number][] = [
    [14, 20],
    [30, 10],
    [50, 16],
    [56, 34],
    [46, 52],
    [26, 54],
    [10, 40],
  ];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-label="Assistente Sabrine Beauty"
    >
      <defs>
        <radialGradient id="cav" cx="50%" cy="40%" r="70%">
          <stop offset="0" stopColor="#2a1f19" />
          <stop offset="1" stopColor="#0d0a08" />
        </radialGradient>
        <linearGradient id="cag" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F6D7C3" />
          <stop offset=".5" stopColor="#E3A98F" />
          <stop offset="1" stopColor="#B9786A" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="31" fill="url(#cav)" stroke="#C8A46A" strokeOpacity=".6" />
      <polyline
        points={pts.map((p) => p.join(",")).join(" ") + " 14,20"}
        fill="none"
        stroke="#C8A46A"
        strokeOpacity=".35"
        strokeWidth=".8"
      />
      {pts.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i === 2 ? 1.8 : 1.2}
          fill={i === 2 ? "#ff4f7b" : "#E8D2AA"}
        />
      ))}
      <text
        x="32"
        y="40"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontStyle="italic"
        fontSize="21"
        fill="url(#cag)"
      >
        SB
      </text>
    </svg>
  );
}
