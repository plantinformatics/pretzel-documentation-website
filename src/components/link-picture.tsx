/** Teams only shows the middle of the picture, and some apps crop it to a square, so everything fits in a square. */
const safeWidth = 600;

/**
 * The picture a link to a page shows, 1200 by 630. `src/app/og/[...slug]/route.tsx` turns it into an image, which only
 * allows some styles. The page builder shows it as it is.
 */
export function LinkPicture({ title, subtitle, sprout }: { title: string; subtitle: string; sprout: string }) {
  const long = title.length > 45;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        // the same green as the sprout's own background, so its edges don't show
        background: '#14532d',
        color: 'white',
        textAlign: 'center',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- this is a picture, not a web page */}
      <img src={sprout} alt="" width={long ? 220 : 300} height={long ? 220 : 300} />
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          width: safeWidth,
          fontSize: long ? 44 : title.length > 20 ? 64 : 88,
          lineHeight: 1.12,
          letterSpacing: '-0.02em',
        }}
      >
        {title}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', width: safeWidth, marginTop: 18, fontSize: 36, lineHeight: 1.25, color: '#86efac' }}>
        {subtitle}
      </div>
    </div>
  );
}
