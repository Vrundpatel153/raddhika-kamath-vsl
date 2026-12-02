import { useId } from 'react';

// Pure geometric calligraphic paths derived on a symmetric 160x100 viewBox (center axis x = 80)
const CENTER_OUTER = 'M 80 10 C 92.5 22, 95.5 36.5, 91 53 L 80 57 L 69 53 C 64.5 36.5, 67.5 22, 80 10 Z';
const CENTER_RING = `${CENTER_OUTER} M 80 15.8 C 88.5 25, 90.5 36, 87 51 L 80 54 L 73 51 C 69.5 36, 71.5 25, 80 15.8 Z`;

const INNER_L_OUTER = 'M 78.6 69.5 C 79.2 52, 72.5 34, 55.5 20.5 C 50.5 42, 58.5 58.5, 78.6 69.5 Z';
const INNER_L_RING = `${INNER_L_OUTER} M 77.6 66.8 C 77.6 51.5, 71.5 36.5, 58.5 25.4 C 56 42, 62.5 56, 77.6 66.8 Z`;

const INNER_R_OUTER = 'M 81.4 69.5 C 80.8 52, 87.5 34, 104.5 20.5 C 109.5 42, 101.5 58.5, 81.4 69.5 Z';
const INNER_R_RING = `${INNER_R_OUTER} M 82.4 66.8 C 82.4 51.5, 88.5 36.5, 101.5 25.4 C 104 42, 97.5 56, 82.4 66.8 Z`;

const OUTER_L_OUTER = 'M 77.2 71.5 C 65.5 56, 50.5 43.5, 25.5 40 C 32.5 59.5, 52.5 72.2, 77.2 71.5 Z';
const OUTER_L_RING = `${OUTER_L_OUTER} M 74.8 69.8 C 64.5 56.5, 50 46.2, 31.2 44 C 37.8 57.8, 54.5 68.5, 74.8 69.8 Z`;

const OUTER_R_OUTER = 'M 82.8 71.5 C 94.5 56, 109.5 43.5, 134.5 40 C 127.5 59.5, 107.5 72.2, 82.8 71.5 Z';
const OUTER_R_RING = `${OUTER_R_OUTER} M 85.2 69.8 C 95.5 56.5, 110 46.2, 128.8 44 C 122.2 57.8, 105.5 68.5, 85.2 69.8 Z`;

const CRESCENT_SWOOSH = 'M 41 75.5 Q 80 89.5, 119 75.5 Q 80 96.5, 41 75.5 Z';

export default function LotusMark({
  className = '',
  animated = false,
  bloom = false,
  etch = false,
}) {
  const uid = useId().replace(/:/g, '');
  const brassGradId = `lotus-brass-${uid}`;
  const cls = [
    className,
    animated ? 'lotus-animated' : '',
    animated && bloom ? 'lotus-bloom' : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (etch) {
    return (
      <svg className={cls} viewBox="0 0 160 100" fill="none" xmlns="http://www.w3.org/2000/svg">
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
    <svg className={cls} viewBox="0 0 160 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={brassGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D7B164" />
          <stop offset="50%" style={{ stopColor: 'var(--brass)' }} />
          <stop offset="100%" stopColor="#8C672A" />
        </linearGradient>
      </defs>

      {/* Center golden brass crown petal (tucked behind front inner petals) */}
      <g className={animated ? 'petal lp-center' : undefined}>
        <path d={CENTER_OUTER} style={{ fill: 'var(--canvas)' }} />
        <path d={CENTER_RING} fillRule="evenodd" fill={`url(#${brassGradId})`} />
      </g>

      {/* Inner left & right plum petals (mask center petal cleanly) */}
      <g className={animated ? 'petal lp-inner-l' : undefined}>
        <path d={INNER_L_OUTER} style={{ fill: 'var(--canvas)' }} />
        <path d={INNER_L_RING} fillRule="evenodd" style={{ fill: 'var(--accent)' }} />
      </g>
      <g className={animated ? 'petal lp-inner-r' : undefined}>
        <path d={INNER_R_OUTER} style={{ fill: 'var(--canvas)' }} />
        <path d={INNER_R_RING} fillRule="evenodd" style={{ fill: 'var(--accent)' }} />
      </g>

      {/* Outer left & right swept wing petals */}
      <g className={animated ? 'petal lp-outer-l' : undefined}>
        <path d={OUTER_L_OUTER} style={{ fill: 'var(--canvas)' }} />
        <path d={OUTER_L_RING} fillRule="evenodd" style={{ fill: 'var(--accent)' }} />
      </g>
      <g className={animated ? 'petal lp-outer-r' : undefined}>
        <path d={OUTER_R_OUTER} style={{ fill: 'var(--canvas)' }} />
        <path d={OUTER_R_RING} fillRule="evenodd" style={{ fill: 'var(--accent)' }} />
      </g>

      {/* Tapered crescent swoosh anchoring the lotus */}
      <path
        className={animated ? 'petal lp-swoosh' : undefined}
        d={CRESCENT_SWOOSH}
        style={{ fill: 'var(--cta)' }}
      />
    </svg>
  );
}
