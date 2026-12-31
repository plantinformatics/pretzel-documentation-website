'use client';

import { useEffect, useRef } from 'react';
import { media } from './shared';

const photo = `${media}images/strategic-partnership/home/wheat-field.png`;
const genotypes = ['#f4c430', '#f7efd2', '#12633a', '#e8622a'];

/** A repeatable number from 0 to 1 for a tile. */
function noise(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function draw(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const { clientWidth: width, clientHeight: height } = canvas;
  const context = canvas.getContext('2d');
  if (!context || !width) return;
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  context.scale(ratio, ratio);

  // the photo fills the bottom, and its sky carries on up behind the title
  const scale = Math.max(width / image.width, (height * 0.62) / image.height);
  const [w, h] = [image.width * scale, image.height * scale];
  const top = height - h;
  context.drawImage(image, (width - w) / 2, top, w, h);
  const sky = context.createLinearGradient(0, top, 0, top + h * 0.12);
  sky.addColorStop(0, '#a3c6de');
  sky.addColorStop(1, '#a3c6de00');
  context.fillStyle = sky;
  context.fillRect(0, top - 1, width, h * 0.12 + 1);

  // towards the right, more of the photo is replaced by tiles, then tiles by genotypes
  const size = width < 700 ? 12 : 18;
  const columns = Math.ceil(width / size);
  const lines = Math.ceil(height / size);
  const small = document.createElement('canvas');
  small.width = columns;
  small.height = lines;
  const reader = small.getContext('2d', { willReadFrequently: true });
  if (!reader) return;
  reader.imageSmoothingQuality = 'high';
  reader.drawImage(canvas, 0, 0, columns * size * ratio, lines * size * ratio, 0, 0, columns, lines);
  const { data } = reader.getImageData(0, 0, columns, lines);

  for (let x = 0; x < columns; x++) {
    const across = x / columns;
    for (let y = 0; y < lines; y++) {
      const [r, g, b] = data.subarray((y * columns + x) * 4);
      const isPlant = g > b + 4;
      if (!isPlant) continue;
      const change = (across - 0.34) / 0.5 + (noise(x, y) - 0.5) * 0.5;
      if (change < 0.2) continue;
      context.fillStyle = `rgb(${r} ${g} ${b})`;
      context.fillRect(x * size, y * size, size, size);
      if (change < 0.6) continue;
      // each accession, a column, mostly has long runs of the same genotype
      const run = Math.floor(y / 3 + noise(x, 1) * 4);
      const kind = noise(run, Math.floor(x / 2) + (noise(x, y) > 0.86 ? 9 : 0));
      const shade = 0.55 + ((r + g + b) / 765) * 1.1;
      context.globalAlpha = Math.min(1, shade);
      context.fillStyle = genotypes[kind < 0.34 ? 0 : kind < 0.56 ? 1 : kind < 0.9 ? 2 : 3];
      context.fillRect(x * size + 1, y * size + 1, size - 2, size - 2);
      context.globalAlpha = 1;
    }
  }
}

export function FieldArt({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const image = new window.Image();
    const observer = new ResizeObserver(() => draw(canvas, image));
    image.crossOrigin = 'anonymous';
    image.onload = () => observer.observe(canvas);
    image.src = photo;
    return () => {
      image.onload = null;
      observer.disconnect();
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden />;
}
