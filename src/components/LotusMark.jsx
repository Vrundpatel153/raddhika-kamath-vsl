import { useId } from 'react';

// Pure calligraphic geometry on a symmetric 180x106 viewBox (center axis x = 90)
const CENTER_OUTER = 'M 90 8 C 101.5 20.5, 105.5 34, 100 48 L 90 53 L 80 48 C 74.5 34, 78.5 20.5, 90 8 Z';
const CENTER_RING = `${CENTER_OUTER} M 90 14.5 C 97.5 23.5, 100.5 34.5, 96.5 47 L 90 50.5 L 83.5 47 C 79.5 34.5, 82.5 23.5, 90 14.5 Z`;

const INNER_L_OUTER = 'M 88.8 73 C 89.2 53, 81.5 33.5, 57.5 19 C 48.5 39, 58.5 60.5, 88.8 73 Z';
const INNER_L_RING = `${INNER_L_OUTER} M 88 69.8 C 87.8 52.5, 80.5 36.2, 61 24.4 C 55 40.5, 63 58, 88 69.8 Z`;

const INNER_R_OUTER = 'M 91.2 73 C 90.8 53, 98.5 33.5, 122.5 19 C 131.5 39, 121.5 60.5, 91.2 73 Z';
const INNER_R_RING = `${INNER_R_OUTER} M 92 69.8 C 92.2 52.5, 99.5 36.2, 119 24.4 C 125 40.5, 117 58, 92 69.8 Z`;

const OUTER_L_OUTER = 'M 87 75.5 C 70 61, 50 43, 20 40.5 C 30 64, 56 79, 87 75.5 Z';
const OUTER_L_RING = `${OUTER_L_OUTER} M 84.5 73.6 C 69 60.5, 50.5 46.5, 27.2 44.8 C 36 62, 58 74.5, 84.5 73.6 Z`;

const OUTER_R_OUTER = 'M 93 75.5 C 110 61, 130 43, 160 40.5 C 150 64, 124 79, 93 75.5 Z';
const OUTER_R_RING = `${OUTER_R_OUTER} M 95.5 73.6 C 111 60.5, 129.5 46.5, 152.8 44.8 C 144 62, 122 74.5, 95.5 73.6 Z`;

const CRESCENT_SWOOSH = 'M 42 78.5 Q 90 93.5, 138 78.5 Q 90 100.5, 42 78.5 Z';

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
      <svg className={cls} viewBox="0 0 180 106" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d={CENTER_RING} fillRule="evenodd" style={{ fill: 'var(--brass)' }} opacity="0.65" />
        <path d={INNER_L_OUTER} style={{ fill: 'var(--canvas)' }} />
        <path d={INNER_L_RING} fillRule="evenodd" style={{ fill: 'var(--brass)' }} opacity="0.82" />
        <path d={INNER_R_OUTER} style={{ fill: 'var(--canvas)' }} />
        <path d={INNER_R_RING} fillRule="evenodd" style={{ fill: 'var(--brass)' }} opacity="0.82" />
        <path d={OUTER_L_RING} fillRule="evenodd" style={{ fill: 'var(--brass)' }} opacity="0.72" />
        <path d={OUTER_R_RING} fillRule="evenodd" style={{ fill: 'var(--brass)' }} opacity="0.72" />
        <path d={CRESCENT_SWOOSH} style={{ fill: 'var(--brass)' }} opacity="0.7" />
      </svg>
    );
  }

  return (
    <svg className={cls} viewBox="0 0 180 106" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={brassGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DEB76B" />
          <stop offset="50%" style={{ stopColor: 'var(--brass)' }} />
          <stop offset="100%" stopColor="#946E2B" />
        </linearGradient>
        <linearGradient id={petalGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style={{ stopColor: 'var(--accent)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--text)' }} stopOpacity="0.92" />
        </linearGradient>
      </defs>

      {/* Center golden brass crown petal tucked behind inner petals */}
      <g className={animated ? 'petal lp-center' : undefined}>
        <path d={CENTER_OUTER} style={{ fill: 'var(--canvas)' }} />
        <path d={CENTER_RING} fillRule="evenodd" fill={`url(#${brassGradId})`} />
      </g>

      {/* Inner left & right wine-plum petals */}
      <g className={animated ? 'petal lp-inner-l' : undefined}>
        <path d={INNER_L_OUTER} style={{ fill: 'var(--canvas)' }} />
        <path d={INNER_L_RING} fillRule="evenodd" fill={`url(#${petalGradId})`} />
      </g>
      <g className={animated ? 'petal lp-inner-r' : undefined}>
        <path d={INNER_R_OUTER} style={{ fill: 'var(--canvas)' }} />
        <path d={INNER_R_RING} fillRule="evenodd" fill={`url(#${petalGradId})`} />
      </g>

      {/* Outer left & right wide wing petals */}
      <g className={animated ? 'petal lp-outer-l' : undefined}>
        <path d={OUTER_L_OUTER} style={{ fill: 'var(--canvas)' }} />
        <path d={OUTER_L_RING} fillRule="evenodd" fill={`url(#${petalGradId})`} />
      </g>
      <g className={animated ? 'petal lp-outer-r' : undefined}>
        <path d={OUTER_R_OUTER} style={{ fill: 'var(--canvas)' }} />
        <path d={OUTER_R_RING} fillRule="evenodd" fill={`url(#${petalGradId})`} />
      </g>

      {/* Tapered crimson crescent swoosh */}
      <path
        className={animated ? 'petal lp-swoosh' : undefined}
        d={CRESCENT_SWOOSH}
        style={{ fill: 'var(--cta)' }}
      />
    </svg>
  );
}
