'use client';

import { useEffect, useRef, useState } from 'react';
import { plotPoints } from './art';
import { gutter } from './shared';
import { ProductNav } from './variant-c';

const count = 3200;
const box = { width: 640, height: 560 };
type Dot = [x: number, y: number, radius: number, opacity: number];
type Shape = { color: [number, number, number]; dots: Dot[] };

function random(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** The middle of the ear's stem, from its tip at 0 to the ground at 1. */
const stem = (t: number) => [300 + 90 * (1 - t) ** 2 - 40 * t * t, 96 + t * 474];

function ear(): Dot[] {
  const r = random(3);
  const grains = Array.from({ length: 19 }, (_, i) => {
    const t = i / 18;
    const [x, y] = stem(t * 0.68);
    const side = i === 0 ? 0 : i % 2 ? 1 : -1;
    const lean = 0.2 + side * 0.62;
    const size = 0.72 + Math.sin(Math.PI * (0.15 + t * 0.75)) * 0.4;
    return { x: x + side * 25 * size, y, lean, length: 33 * size, width: 13 * size };
  });
  return Array.from({ length: count }, (_, i) => {
    const part = i / count;
    if (part > 0.93) {
      const [x, y] = stem(0.66 + r() * 0.34);
      return [x + (r() - 0.5) * 6, y, 1.3, 0.75];
    }
    const { x, y, lean, length, width } = grains[i % grains.length];
    const [up, across] = [[Math.sin(lean), -Math.cos(lean)], [Math.cos(lean), Math.sin(lean)]];
    if (part > 0.72) {
      // the awns, which thin out towards their ends
      const along = length + r() ** 1.3 * 165;
      const bend = ((along - length) / 165) ** 2 * 16 * Math.sign(lean);
      return [x + up[0] * along + across[0] * bend, y + up[1] * along + across[1] * bend, 1, 0.7 - (along - length) / 300];
    }
    const angle = r() * Math.PI * 2;
    const out = r() ** 0.3;
    const [a, b] = [Math.cos(angle) * out, Math.sin(angle) * out];
    // lit from the left
    return [x + across[0] * a * width + up[0] * b * length, y + across[1] * a * width + up[1] * b * length, 1.35, 0.6 - a * 0.4];
  });
}

function drawer(): Dot[] {
  const r = random(17);
  const columns = 64;
  const picked = new Set(Array.from({ length: 130 }, () => Math.floor(r() * 800)));
  return Array.from({ length: count }, (_, i) => {
    // four dots to a seed
    const seed = Math.floor(i / 4);
    const [x, y] = [(seed % (columns / 2)) * 19 + 24, Math.floor(seed / (columns / 2)) * 21 + 20];
    const on = picked.has(seed);
    const angle = (i % 4) * (Math.PI / 2) + 0.6;
    return [x + Math.cos(angle) * 2.4, y + Math.sin(angle) * 3.4, on ? 3.2 : 2, on ? 1 : 0.26];
  });
}

const plot = (): Dot[] => plotPoints(count, 21).map(([x, y], i) => [20 + x * 600, 20 + y * 510, i % 6 ? 1.7 : 2.6, i % 6 ? 0.55 : 1]);

function chromosomes(): Dot[] {
  const r = random(29);
  const xs = [70, 320, 570];
  const marks = xs.map(() => Array.from({ length: 13 }, () => 40 + r() * 480).sort((a, b) => a - b));
  return Array.from({ length: count }, (_, i) => {
    if (i % 2) {
      const from = i % 4 === 1 ? 0 : 1;
      const mark = Math.floor(r() * 13);
      const t = r();
      return [xs[from] + (xs[from + 1] - xs[from]) * t, marks[from][mark] + (marks[from + 1][mark] - marks[from][mark]) * t, 1.1, 0.6];
    }
    const x = xs[Math.floor(r() * 3)];
    const y = 20 + r() * 520;
    // narrow at the centromere
    const half = 15 - 9 * Math.exp(-(((y - 220) / 16) ** 2));
    return [x + (r() * 2 - 1) * half, y, 1.7, 0.95];
  });
}

function makeShapes(): Record<string, Shape> {
  return {
    ear: { color: [240, 200, 106], dots: ear() },
    Genolink: { color: [84, 212, 212], dots: drawer() },
    Fairybread: { color: [190, 151, 247], dots: plot() },
    Pretzel: { color: [255, 134, 66], dots: chromosomes() },
  };
}

const morph = 1300;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Draws the dots, and returns a function that moves them into another shape. */
function start(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const shapes = makeShapes();
  let target = shapes.ear;
  const now: number[][] = target.dots.map((dot) => [...dot]);
  let from = now.map((dot) => [...dot]);
  let color: number[] = [...target.color];
  let fromColor = color;
  let began = -Infinity;
  let frame = 0;

  function draw(time: number) {
    if (!context) return;
    const { clientWidth: width, clientHeight: height } = canvas;
    const ratio = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    const scale = Math.min(width / box.width, height / box.height) * ratio;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.setTransform(scale, 0, 0, scale, (canvas.width - box.width * scale) / 2, canvas.height - box.height * scale);

    const passed = still.matches ? Infinity : (time - began) / morph;
    const mix = Math.min(1, passed);
    color = target.color.map((c, i) => fromColor[i] + (c - fromColor[i]) * mix);
    context.fillStyle = `rgb(${color.map(Math.round).join(' ')})`;
    now.forEach((dot, i) => {
      // dots set off at different times
      const t = ease(Math.max(0, Math.min(1, passed * 1.6 - ((i * 7919) % 1000) / 1667)));
      for (let k = 0; k < 4; k++) dot[k] = from[i][k] + (target.dots[i][k] - from[i][k]) * t;
      context.globalAlpha = Math.max(0.05, Math.min(1, dot[3]));
      context.beginPath();
      context.arc(dot[0], dot[1], dot[2], 0, Math.PI * 2);
      context.fill();
    });
    frame = passed < 1 ? requestAnimationFrame(draw) : 0;
  }
  const redraw = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  };

  const observer = new ResizeObserver(redraw);
  observer.observe(canvas);
  return {
    show(name: string) {
      if (target === shapes[name]) return;
      from = now.map((dot) => [...dot]);
      fromColor = color;
      target = shapes[name];
      began = performance.now();
      redraw();
    },
    stop() {
      cancelAnimationFrame(frame);
      observer.disconnect();
    },
  };
}

const tour = ['ear', 'Genolink', 'Fairybread', 'Pretzel', 'ear'];

export function GrainHero({ title, text }: { title: string; text: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const art = useRef<ReturnType<typeof start>>(null);
  const [pointed, setPointed] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const shown = pointed ?? tour[step];

  useEffect(() => {
    if (!canvas.current) return;
    const started = start(canvas.current);
    art.current = started;
    return () => started.stop();
  }, []);

  useEffect(() => art.current?.show(shown), [shown]);

  // shows each product once, then rests on the ear
  useEffect(() => {
    if (pointed || step === tour.length - 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => setStep(step + 1), 3400);
    return () => clearTimeout(timer);
  }, [pointed, step]);

  return (
    <section className="dark bg-[#10180f] text-white">
      <div className={`${gutter} grid items-center gap-x-8 pt-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)] lg:pt-0`}>
        <div>
          <h1 className="max-w-[19ch] text-4xl leading-[1.05] font-bold tracking-tight text-balance md:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-5 max-w-[36ch] text-lg text-neutral-300">{text}</p>
        </div>
        <canvas ref={canvas} className="h-96 w-full md:h-[560px]" aria-hidden />
      </div>
      <ProductNav onPoint={setPointed} />
    </section>
  );
}
