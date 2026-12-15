import { ImageResponse } from 'next/og';
import { recentRegistry } from '@/media/current';
import { wheatField } from '@/media/site-media';

// the picture a link to this page shows in Teams, Slack, email and social media
export const alt = 'Australian Grains Genebank Strategic Partnership, over a field of green wheat';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  const { files } = await recentRegistry([wheatField]);

  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', position: 'relative', background: '#1f3d1a' }}>
      <img
        src={files[wheatField].versions.at(-1)!.url}
        alt=""
        width={1200}
        height={630}
        style={{ position: 'absolute', inset: 0, objectFit: 'cover' }}
      />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          width: '100%',
          height: '100%',
          padding: 64,
          position: 'relative',
          backgroundImage: 'linear-gradient(to top, rgba(0,0,0,0.8), rgba(0,0,0,0.15))',
          color: 'white',
        }}
      >
        <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.1 }}>Australian Grains Genebank Strategic Partnership</div>
        <div style={{ fontSize: 30, opacity: 0.9, marginTop: 24 }}>
          Datasets, digital tools, Community of Practice meetings and training
        </div>
      </div>
    </div>,
    size,
  );
}
