/** Bands between chromosomes that match, as in a riparian plot. The positions are made up. */
const width = 1440;
const height = 440;
const bar = 12;
const rows = 5;
const colors = ['#0b7285', '#2b9a8b', '#7fb546', '#f0b429', '#f0702c', '#c43d5c', '#6b3fa0'];
const round = (n: number) => Math.round(n * 10) / 10;

/** The order of the chromosomes' pieces in each genome. Each chromosome is in three pieces. */
const pieces = Array.from({ length: 21 }, (_, i) => i);
const swaps: [from: number, to: number][][] = [[], [[4, 5]], [[4, 5], [11, 14]], [[11, 14], [7, 8]], [[7, 8], [17, 18], [1, 2]]];
const sizes = pieces.map((i) => 0.7 + ((i * 37) % 11) / 14);

const genomes = swaps.map((changes, row) => {
  const order = [...pieces];
  for (const [a, b] of changes) [order[a], order[b]] = [order[b], order[a]];
  const lengths = order.map((piece) => sizes[piece] * (1 + (((piece * 13 + row * 29) % 9) - 4) / 26));
  const gap = 16;
  const left = -40 - row * 8;
  const scale = (width + 80 + row * 16 - gap * 6) / lengths.reduce((a, b) => a + b, 0);
  const y = 10 + (row * (height - 20 - bar)) / (rows - 1);
  const starts = lengths.map((_, i) => left + lengths.slice(0, i).reduce((a, b) => a + b, 0) * scale + Math.floor(i / 3) * gap);
  return order
    .map((piece, i) => ({ piece, y, start: round(starts[i]), end: round(starts[i] + lengths[i] * scale) }))
    .sort((a, b) => a.piece - b.piece);
});

export function RiparianArt({ className }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      {genomes.slice(1).map((genome, row) =>
        genome.map((to, i) => {
          const from = genomes[row][i];
          const [top, bottom] = [from.y + bar, to.y];
          const middle = round((top + bottom) / 2);
          return (
            <path
              key={`${row}-${i}`}
              fill={colors[Math.floor(i / 3)]}
              opacity={[0.72, 0.5, 0.86][i % 3]}
              d={`M${from.start} ${top}C${from.start} ${middle} ${to.start} ${middle} ${to.start} ${bottom}H${to.end}C${to.end} ${middle} ${from.end} ${middle} ${from.end} ${top}Z`}
            />
          );
        }),
      )}
      {genomes.map((genome, row) =>
        genome.map(({ piece, start, end, y }) => (
          <rect key={`${row}-${piece}`} x={start} y={y} width={round(end - start)} height={bar} className="fill-fd-foreground" />
        )),
      )}
    </svg>
  );
}
