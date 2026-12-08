import { useId } from 'react';

// Exact geometric paths traced from brand reference on 180x106 symmetric canvas (cx = 90)
// Center golden crown arms descend strictly behind INNER_L/INNER_R masks (zero bottom loop in center cleft)
const CENTER_CROWN =
  'M 90 8.5 C 101 19, 105.5 30, 104 40 L 100 39.5 C 100.2 30.5, 97 21.5, 90 13.8 C 83 21.5, 79.8 30.5, 80 39.5 L 76 40 C 74.5 30, 79 19, 90 8.5 Z';

// Inner left & right petals (rendered OVER golden crown with opaque canvas fill)
const INNER_L_OUTER =
  'M 89.2 76.8 C 88.4 60, 83.2 44, 75.5 35.5 C 68.5 27.8, 60.5 23.2, 51.5 22 C 47.5 39, 55.5 63.5, 89.2 76.8 Z';
const INNER_L_RING =
  `${INNER_L_OUTER} M 88.1 74 C 86.5 59, 81.2 45.5, 74 37.5 C 67.8 30.8, 61.5 27.2, 55 26.2 C 53 41, 60.5 61, 88.1 74 Z`;

const INNER_R_OUTER =
  'M 90.8 76.8 C 91.6 60, 96.8 44, 104.5 35.5 C 111.5 27.8, 119.5 23.2, 128.5 22 C 132.5 39, 124.5 63.5, 90.8 76.8 Z';
const INNER_R_RING =
  `${INNER_R_OUTER} M 91.9 74 C 93.5 59, 98.8 45.5, 106 37.5 C 112.2 30.8, 118.5 27.2, 125 26.2 C 127 41, 119.5 61, 91.9 74 Z`;

// Outer left & right swept wing petals ending cleanly in delicate wave beside central notch
const OUTER_L_OUTER =
  'M 88.2 77.2 C 74 68, 55 44, 19.5 42.5 C 30 66.5, 55 78.8, 76.5 75.8 C 82.2 75, 85.8 75.8, 88.2 77.2 Z';
const OUTER_L_RING =
  `${OUTER_L_OUTER} M 85.2 74.6 C 72 67.2, 54 47.5, 26.8 46.5 C 36 65.5, 57.5 75.2, 76 72.8 C 79.8 72.4, 83 73.2, 85.2 74.6 Z`;

const OUTER_R_OUTER =
  'M 91.8 77.2 C 106 68, 125 44, 160.5 42.5 C 150 66.5, 125 78.8, 103.5 75.8 C 97.8 75, 94.2 75.8, 91.8 77.2 Z';
const OUTER_R_RING =
  `${OUTER_R_OUTER} M 94.8 74.6 C 108 67.2, 126 47.5, 153.2 46.5 C 144 65.5, 122.5 75.2, 104 72.8 C 100.2 72.4, 97 73.2, 94.8 74.6 Z`;

// Tapered crimson crescent arc beneath the lotus wave
const CRESCENT_SWOOSH = 'M 41 79.5 Q 90 98.5, 139 79.5 Q 90 106.5, 41 79.5 Z';

export default function LotusMark({
  className = '',
  animated = false,
  bloom = false,
  etch = false,
}) {
  const uid = useId().replace(/:/g, '');
  const brassGradId = `lotus-brass-${uid}`;
  const petalGradId = `lotus-petal-${uid}`;
  const cls = [
    className,
    animated ? 'lotus-animated' : '',
    animated && bloom ? 'lotus-bloom' : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (etch) {
    return (
      <svg className={cls} width="58" height="34" viewBox="0 0 180 106" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d={CENTER_CROWN} style={{ fill: 'var(--brass, #9C7A3C)' }} opacity="0.65" />
        <path d={OUTER_L_OUTER} style={{ fill: 'var(--canvas, #FAF7F5)' }} />
        <path d={OUTER_L_RING} fillRule="evenodd" style={{ fill: 'var(--brass, #9C7A3C)' }} opacity="0.72" />
        <path d={OUTER_R_OUTER} style={{ fill: 'var(--canvas, #FAF7F5)' }} />
        <path d={OUTER_R_RING} fillRule="evenodd" style={{ fill: 'var(--brass, #9C7A3C)' }} opacity="0.72" />
        <path d={INNER_L_OUTER} style={{ fill: 'var(--canvas, #FAF7F5)' }} />
        <path d={INNER_L_RING} fillRule="evenodd" style={{ fill: 'var(--brass, #9C7A3C)' }} opacity="0.82" />
        <path d={INNER_R_OUTER} style={{ fill: 'var(--canvas, #FAF7F5)' }} />
        <path d={INNER_R_RING} fillRule="evenodd" style={{ fill: 'var(--brass, #9C7A3C)' }} opacity="0.82" />
        <path d={CRESCENT_SWOOSH} style={{ fill: 'var(--brass, #9C7A3C)' }} opacity="0.7" />
      </svg>
    );
  }

  return (
    <svg className={cls} width="58" height="34" viewBox="0 0 180 106" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={brassGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DEB76B" />
          <stop offset="50%" style={{ stopColor: 'var(--brass, #9C7A3C)' }} />
          <stop offset="100%" stopColor="#946E2B" />
        </linearGradient>
        <linearGradient id={petalGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style={{ stopColor: 'var(--accent, #7A3E54)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--text, #2B1622)' }} stopOpacity="0.94" />
        </linearGradient>
      </defs>

      {/* Center golden brass crown arch (tucked completely behind inner petals) */}
      <path
        className={animated ? 'petal lp-center' : undefined}
        d={CENTER_CROWN}
        fill={`url(#${brassGradId})`}
      />

      {/* Outer wing petals tucked smoothly under inner petals */}
      <g className={animated ? 'petal lp-outer-l' : undefined}>
        <path d={OUTER_L_OUTER} style={{ fill: 'var(--canvas, #FAF7F5)' }} />
        <path d={OUTER_L_RING} fillRule="evenodd" fill={`url(#${petalGradId})`} />
      </g>
      <g className={animated ? 'petal lp-outer-r' : undefined}>
        <path d={OUTER_R_OUTER} style={{ fill: 'var(--canvas, #FAF7F5)' }} />
        <path d={OUTER_R_RING} fillRule="evenodd" fill={`url(#${petalGradId})`} />
      </g>

      {/* Front inner wine-plum petals masking crown legs cleanly */}
      <g className={animated ? 'petal lp-inner-l' : undefined}>
        <path d={INNER_L_OUTER} style={{ fill: 'var(--canvas, #FAF7F5)' }} />
        <path d={INNER_L_RING} fillRule="evenodd" fill={`url(#${petalGradId})`} />
      </g>
      <g className={animated ? 'petal lp-inner-r' : undefined}>
        <path d={INNER_R_OUTER} style={{ fill: 'var(--canvas, #FAF7F5)' }} />
        <path d={INNER_R_RING} fillRule="evenodd" fill={`url(#${petalGradId})`} />
      </g>

      {/* Tapered crimson crescent swoosh */}
      <path
        className={animated ? 'petal lp-swoosh' : undefined}
        d={CRESCENT_SWOOSH}
        style={{ fill: 'var(--cta, #C84B31)' }}
      />
    </svg>
  );
}
