/** Drawings of what each product shows. They use the text's colour. */

function random(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const round = (n: number) => Math.round(n * 10) / 10;

/** Points in the shape of Fairybread's wheat plot, from 0 to 1. */
export function plotPoints(count: number, seed = 7) {
  const r = random(seed);
  return Array.from({ length: count }, () => {
    const spread = (r() + r() + r() - 1.5) * 0.13;
    const part = r();
    if (part < 0.34) {
      // the long tail
      const t = Math.pow(r(), 0.55);
      return [0.03 + t * 0.68, 0.97 - t * 0.8 + spread * 0.5];
    }
    if (part < 0.68) {
      // the right arm
      const t = r();
      return [0.7 + t * 0.27, 0.15 + t * 0.4 + spread * (1 + t * 0.2)];
    }
    // the peak, where most are
    return [0.71 + (r() - 0.5) * 0.2, 0.18 + spread + r() * 0.08];
  }).map(([x, y]) => [round(x * 1000) / 1000, round(y * 1000) / 1000]);
}

/** Rows of accessions, with some linked to their genotypes. */
export function LedgerArt({ className }: { className?: string }) {
  const r = random(11);
  const picked = [1, 3, 4, 7];
  return (
    <svg viewBox="0 0 400 260" className={className} aria-hidden fill="currentColor">
      {Array.from({ length: 9 }, (_, row) => {
        const y = 14 + row * 27;
        const on = picked.includes(row);
        return (
          <g key={row}>
            <g opacity={on ? 1 : 0.32}>
              <rect x="4" y={y} width="14" height="14" rx="3" />
              <rect x="30" y={y + 2} width={round(44 + r() * 30)} height="10" rx="5" />
              <rect x="116" y={y + 2} width={round(30 + r() * 50)} height="10" rx="5" />
            </g>
            {on && (
              <>
                <path
                  d={`M212 ${y + 7}C250 ${y + 7} 240 ${59 + picked.indexOf(row) * 46} 278 ${59 + picked.indexOf(row) * 46}`}
                  fill="none" stroke="currentColor" strokeWidth="2.5"
                />
                {Array.from({ length: 6 }, (_, i) => (
                  <rect
                    key={i} x={280 + i * 19} y={45 + picked.indexOf(row) * 46} width="16" height="28" rx="2"
                    opacity={[1, 0.65, 0.35][Math.floor(r() * 3)]}
                  />
                ))}
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Genotypes on a plot. */
export function PlotArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 260" className={className} aria-hidden fill="currentColor">
      <path d="M8 4V252H396" fill="none" stroke="currentColor" strokeWidth="2" opacity=".5" />
      {plotPoints(300).map(([x, y], i) => (
        <circle key={i} cx={round(18 + x * 372)} cy={round(6 + y * 238)} r={3.6} opacity={i % 3 ? 0.5 : 1} />
      ))}
    </svg>
  );
}

/** Chromosomes side by side, with lines between matching places. */
export function AxesArt({ className }: { className?: string }) {
  const left = [24, 46, 60, 96, 108, 120, 168, 190, 214, 232];
  const right = [40, 30, 78, 84, 150, 136, 120, 206, 198, 236];
  const far = [20, 62, 50, 104, 128, 140, 160, 182, 226, 216];
  const line = (x1: number, a: number[], x2: number, b: number[]) =>
    a.map((y, i) => (
      <path key={`${x1}-${i}`} d={`M${x1} ${y}L${x2} ${b[i]}`} stroke="currentColor" strokeWidth="2" opacity=".55" />
    ));
  return (
    <svg viewBox="0 0 400 260" className={className} aria-hidden fill="currentColor">
      {line(47, left, 193, right)}
      {line(207, right, 353, far)}
      {[[40, left], [200, right], [360, far]].map(([x, ys]) => (
        <g key={x as number}>
          <rect x={(x as number) - 8} y="6" width="16" height="248" rx="8" />
          {(ys as number[]).map((y) => (
            <rect key={y} x={(x as number) - 16} y={y - 2} width="32" height="4" rx="2" />
          ))}
        </g>
      ))}
    </svg>
  );
}

/** A genebank, then its plot, then one region of a genome. For a dark background. */
export function JourneyArt({ className }: { className?: string }) {
  const r = random(5);
  const seeds = Array.from({ length: 17 * 18 }, (_, i) => ({
    x: 24 + (i % 17) * 20, y: 22 + Math.floor(i / 17) * 20, on: r() < 0.16,
  }));
  const points = plotPoints(420, 21).map(([x, y], i) => ({
    x: round(450 + x * 320), y: round(20 + y * 335), on: i % 5 === 0,
  }));
  const from = seeds.filter(({ on, x }) => on && x > 160).slice(0, 18);
  const to = points.filter(({ on }) => on);
  const axes = [870, 1010, 1150];
  const marks = axes.map(() => Array.from({ length: 12 }, () => round(30 + r() * 320)).sort((a, b) => a - b));

  return (
    <svg viewBox="0 0 1200 380" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <g fill="none" strokeWidth="1.5" opacity=".55">
        {from.map((seed, i) => {
          const point = to[(i * 3) % to.length];
          return (
            <path key={i} stroke="var(--genolink-color)"
              d={`M${seed.x} ${seed.y}C${seed.x + 120} ${seed.y} ${point.x - 120} ${point.y} ${point.x} ${point.y}`} />
          );
        })}
        {marks[0].map((y, i) => {
          const point = to[(i * 5) % to.length];
          return (
            <path key={i} stroke="var(--fairybread-color)"
              d={`M${point.x} ${point.y}C${point.x + 80} ${point.y} ${axes[0] - 80} ${y} ${axes[0]} ${y}`} />
          );
        })}
        {[0, 1].map((axis) =>
          marks[axis].map((y, i) => (
            <path key={`${axis}-${i}`} stroke="var(--pretzel-color)" d={`M${axes[axis]} ${y}L${axes[axis + 1]} ${marks[axis + 1][i]}`} />
          )),
        )}
      </g>
      {seeds.map(({ x, y, on }) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={on ? 6 : 4} fill={on ? 'var(--genolink-color)' : '#5a5a5a'} />
      ))}
      {points.map(({ x, y, on }, i) => (
        <circle key={i} cx={x} cy={y} r={on ? 4.5 : 3.5} fill={on ? 'var(--fairybread-color)' : '#6a6a6a'} />
      ))}
      {axes.map((x, axis) => (
        <g key={x} fill="var(--pretzel-color)">
          <rect x={x - 7} y="16" width="14" height="348" rx="7" />
          {marks[axis].map((y, i) => <rect key={i} x={x - 15} y={y - 2} width="30" height="4" rx="2" />)}
        </g>
      ))}
    </svg>
  );
}
