export default function LotusMark({
  className = '',
  animated = false,
  bloom = false,
  etch = false,
  filledCenter = false,
}) {
  const cls = [
    className,
    animated ? 'lotus-animated' : '',
    animated && bloom ? 'lotus-bloom' : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (etch) {
    return (
      <svg className={cls} viewBox="0 0 112 66" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M56 58 C45 43, 45 21, 56 7 C67 21, 67 43, 56 58 Z" style={{ stroke: 'var(--brass)' }} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M56 58 C38 48, 28 31, 33 14 C44 19, 52 34, 56 58 Z" style={{ stroke: 'var(--brass)' }} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M56 58 C74 48, 84 31, 79 14 C68 19, 60 34, 56 58 Z" style={{ stroke: 'var(--brass)' }} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M56 58 C32 57, 13 47, 7 29 C21 29, 39 39, 56 58 Z" style={{ stroke: 'var(--brass)' }} strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M56 58 C80 57, 99 47, 105 29 C91 29, 73 39, 56 58 Z" style={{ stroke: 'var(--brass)' }} strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    );
  }

  return (
    <svg className={cls} viewBox="0 0 112 66" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        className={animated ? 'petal lp-outer-l' : undefined}
        d="M56 58 C32 57, 13 47, 7 29 C21 29, 39 39, 56 58 Z"
        style={{ stroke: 'var(--accent)' }}
        strokeWidth={filledCenter ? '1.8' : '1.7'}
        fill={filledCenter ? 'rgba(156, 122, 60, 0.03)' : 'none'}
        strokeLinejoin="round"
      />
      <path
        className={animated ? 'petal lp-outer-r' : undefined}
        d="M56 58 C80 57, 99 47, 105 29 C91 29, 73 39, 56 58 Z"
        style={{ stroke: 'var(--accent)' }}
        strokeWidth={filledCenter ? '1.8' : '1.7'}
        fill={filledCenter ? 'rgba(156, 122, 60, 0.03)' : 'none'}
        strokeLinejoin="round"
      />
      <path
        className={animated ? 'petal lp-inner-l' : undefined}
        d="M56 58 C38 48, 28 31, 33 14 C44 19, 52 34, 56 58 Z"
        style={{ stroke: 'var(--accent)' }}
        strokeWidth={filledCenter ? '1.8' : '1.75'}
        fill={filledCenter ? 'rgba(156, 122, 60, 0.05)' : 'rgba(156, 122, 60, 0.04)'}
        strokeLinejoin="round"
      />
      <path
        className={animated ? 'petal lp-inner-r' : undefined}
        d="M56 58 C74 48, 84 31, 79 14 C68 19, 60 34, 56 58 Z"
        style={{ stroke: 'var(--accent)' }}
        strokeWidth={filledCenter ? '1.8' : '1.75'}
        fill={filledCenter ? 'rgba(156, 122, 60, 0.05)' : 'rgba(156, 122, 60, 0.04)'}
        strokeLinejoin="round"
      />
      <path
        className={animated ? 'petal lp-center' : undefined}
        d="M56 58 C45 43, 45 21, 56 7 C67 21, 67 43, 56 58 Z"
        style={{ stroke: 'var(--brass)' }}
        strokeWidth={filledCenter ? '1.9' : '1.8'}
        fill={filledCenter ? 'var(--canvas)' : 'rgba(156, 122, 60, 0.07)'}
        strokeLinejoin="round"
      />
    </svg>
  );
}
