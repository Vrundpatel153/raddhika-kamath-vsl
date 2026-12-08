import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import LotusMark from '../components/LotusMark';
import BookingModal from '../components/BookingModal';
import { CLIENT_STORIES, SERVICES } from '../data/offerings';
import '../styles/vsl.css';

const MANIFESTO_WORDS =
  'Real inner work goes beyond surface advice—shifting deep subconscious patterns so you can build calmer, happier relationships.'.split(
    ' '
  );

function ThinArrow() {
  return (
    <svg
      className="thin-arrow-svg"
      width="16"
      height="10"
      viewBox="0 0 18 10"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="1" y1="5" x2="16" y2="5" />
      <polyline points="12 1 16.5 5 12 9" />
    </svg>
  );
}

function renderRevealWords(text) {
  return text.split(' ').map((word, idx, arr) => (
    <span key={`${word}-${idx}`} className="reveal-word-wrap">
      <span className="reveal-word">{word}</span>
      {idx < arr.length - 1 ? ' ' : ''}
    </span>
  ));
}

function formatDuration(sec) {
  const m = Math.floor(sec / 60);
  const r = sec % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

export default function VslPage({ arrivalDone, doorPhase }) {
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState('#vsl-player');
  const [navLotusBloom, setNavLotusBloom] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);

  const marqueeRef = useRef(null);
  const trackRef = useRef(null);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startScroll: 0 });
  const scrollPosRef = useRef(0);

  const manifestoRef = useRef(null);
  const wordRefs = useRef([]);
  const cardRefs = useRef([]);
  const revealGroupRefs = useRef([]);

  const registerRevealGroup = (idx) => (el) => {
    revealGroupRefs.current[idx] = el;
  };

  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [showNotice, setShowNotice] = useState(false);

  useEffect(() => {
    document.title = 'Raddhika Kamath – Relationship Coach & Tarot Reader';
  }, []);

  // OakSun-inspired scroll-scrubbed word opacity reveal + sticky stacking card depth
  useEffect(() => {
    let rafId = 0;

    const updateScrollFx = () => {
      rafId = 0;
      const vh = window.innerHeight || 800;

      // 1. Word-by-word text opacity scrub (manifesto + all headings)
      const scrubWords = (container, wordEls, startRatio = 0.88, endRatio = 0.28, base = 0.16) => {
        if (!container || !wordEls.length) return;
        const rect = container.getBoundingClientRect();
        const start = vh * startRatio;
        const end = vh * endRatio;
        const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
        const total = wordEls.length;
        for (let i = 0; i < total; i += 1) {
          const wEl = wordEls[i];
          if (!wEl) continue;
          const wordStart = (i / total) * 0.78;
          const wordEnd = wordStart + 0.22;
          const local = Math.min(1, Math.max(0, (progress - wordStart) / (wordEnd - wordStart)));
          wEl.style.opacity = (base + local * (1 - base)).toFixed(3);
          wEl.style.transform = `translateY(${((1 - local) * 7).toFixed(2)}px)`;
        }
      };

      scrubWords(manifestoRef.current, wordRefs.current, 0.88, 0.28, 0.16);

      revealGroupRefs.current.forEach((groupEl) => {
        if (!groupEl) return;
        const spans = groupEl.querySelectorAll('.reveal-word');
        scrubWords(groupEl, spans, 0.92, 0.48, 0.18);
      });

      // 2. Sticky stacking cards subtle depth shrink when next card rises over
      const cards = cardRefs.current;
      for (let i = 0; i < cards.length - 1; i += 1) {
        const cur = cards[i];
        const next = cards[i + 1];
        if (!cur || !next) continue;
        const curRect = cur.getBoundingClientRect();
        const nextRect = next.getBoundingClientRect();
        const overlapSpan = Math.max(1, curRect.height * 0.85);
        const covered = Math.min(1, Math.max(0, (curRect.bottom - nextRect.top) / overlapSpan));
        const scale = 1 - covered * 0.036;
        const dim = 1 - covered * 0.08;
        cur.style.transform = `scale(${scale.toFixed(4)})`;
        cur.style.filter = `brightness(${dim.toFixed(3)})`;
      }
      if (cards[cards.length - 1]) {
        cards[cards.length - 1].style.transform = 'scale(1)';
        cards[cards.length - 1].style.filter = 'brightness(1)';
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateScrollFx);
    };

    updateScrollFx();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Gentle auto-scroll marquee with seamless wrap + manual touch/drag pause
  useEffect(() => {
    const viewport = marqueeRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    let rafId = 0;
    let lastTime = performance.now();
    scrollPosRef.current = viewport.scrollLeft;

    const tick = (now) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;

      const halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0) {
        if (!pausedRef.current && !dragRef.current.active) {
          scrollPosRef.current += (dt / 1000) * 28;
          if (scrollPosRef.current >= halfWidth) {
            scrollPosRef.current -= halfWidth;
          }
          viewport.scrollLeft = scrollPosRef.current;
        } else {
          scrollPosRef.current = viewport.scrollLeft;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const pauseAutoScroll = () => {
    clearTimeout(resumeTimerRef.current);
    pausedRef.current = true;
  };

  const scheduleAutoResume = (delay = 900) => {
    clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      const viewport = marqueeRef.current;
      if (viewport) scrollPosRef.current = viewport.scrollLeft;
      pausedRef.current = false;
    }, delay);
  };

  const handleMarqueePointerDown = (e) => {
    if (e.pointerType === 'touch') return;
    const viewport = marqueeRef.current;
    if (!viewport) return;
    pauseAutoScroll();
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScroll: viewport.scrollLeft,
    };
    viewport.setPointerCapture?.(e.pointerId);
  };

  const handleMarqueePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const viewport = marqueeRef.current;
    if (!viewport) return;
    const dx = e.clientX - dragRef.current.startX;
    viewport.scrollLeft = dragRef.current.startScroll - dx;
    scrollPosRef.current = viewport.scrollLeft;
  };

  const handleMarqueePointerUp = (e) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    marqueeRef.current?.releasePointerCapture?.(e.pointerId);
    scheduleAutoResume(1000);
  };

  // Glass capsule scroll squeeze hysteresis
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled((prev) => {
        if (y > 48 && !prev) return true;
        if (y < 16 && prev) return false;
        return prev;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Bloom navbar lotus once arrival / door reveal clears
  useEffect(() => {
    if (!arrivalDone) return;
    const delay = doorPhase === 'entering' || doorPhase === 'opening' ? 620 : 60;
    const timer = setTimeout(() => {
      requestAnimationFrame(() => setNavLotusBloom(true));
    }, delay);
    return () => clearTimeout(timer);
  }, [arrivalDone, doorPhase]);

  // Simulated VSL timer playback
  useEffect(() => {
    if (!playing) return;
    setShowNotice(true);
    const noticeTimer = setTimeout(() => setShowNotice(false), 2800);
    const interval = setInterval(() => {
      setSeconds((prev) => Math.min(prev + 1, 2099));
    }, 1000);
    return () => {
      clearTimeout(noticeTimer);
      clearInterval(interval);
    };
  }, [playing]);

  const openBooking = (e) => {
    if (e) e.preventDefault();
    setBookingOpen(true);
  };

  const progressPct = Math.max(1, (seconds / 2099) * 100);

  return (
    <>
      <main className="page-canvas vsl-page">
        {/* ── NAVBAR ── */}
        <header className={`navbar${scrolled ? ' scrolled' : ''}`}>
          <div className="nav-inner">
            <Link to="/" className="brand">
              <LotusMark className="brand-lotus" />
              <div className="brand-text">
                <span className="brand-name">Raddhika Kamath</span>
                <span className="brand-sub">RELATIONSHIP COACH &amp; TAROT READER</span>
              </div>
            </Link>

            <div className="nav-right">
              <ul className="nav-links">
                <li>
                  <a
                    href="#hero"
                    className={activeNav === '#hero' ? 'active' : ''}
                    onClick={() => setActiveNav('#hero')}
                  >
                    About
                  </a>
                </li>
                <li>
                  <a
                    href="#services"
                    className={activeNav === '#services' ? 'active' : ''}
                    onClick={() => setActiveNav('#services')}
                  >
                    Services
                  </a>
                </li>
                <li>
                  <a
                    href="#testimonials"
                    className={activeNav === '#testimonials' ? 'active' : ''}
                    onClick={() => setActiveNav('#testimonials')}
                  >
                    Reviews
                  </a>
                </li>
                <li>
                  <a
                    href="#vsl-player"
                    className={activeNav === '#vsl-player' ? 'active' : ''}
                    onClick={() => setActiveNav('#vsl-player')}
                  >
                    VSL
                  </a>
                </li>
              </ul>
              <button type="button" className="nav-cta" onClick={openBooking}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4.5" width="18" height="16.5" rx="2" />
                  <line x1="16" y1="2.5" x2="16" y2="6.5" />
                  <line x1="8" y1="2.5" x2="8" y2="6.5" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>Book a Call</span>
              </button>
            </div>
          </div>
        </header>

        <div className="page-inner">
          {/* ── HERO ── */}
          <section className="hero" id="hero">
            <div className="hero-portrait">
              <img src="/assets/portrait-p2.png" alt="Raddhika Kamath" />
            </div>
            <div className="hero-copy">
              <h1 className="hero-title hero-title-reveal">
                <span className="hw" style={{ '--hw': 0 }}>Heal,</span>{' '}
                <span className="hw" style={{ '--hw': 1 }}>Grow</span>{' '}
                <span className="hw" style={{ '--hw': 2 }}>&amp;</span>
                <br />
                <span className="hw" style={{ '--hw': 3 }}>Build</span>{' '}
                <span className="hw" style={{ '--hw': 4 }}>Fulfilling</span>
                <br />
                <em className="hw" style={{ '--hw': 5 }}>Relationships</em>
              </h1>
              <div className="hero-divider" aria-hidden="true">
                <span className="hero-divider-line" />
                <LotusMark className="hero-divider-lotus" />
                <span className="hero-divider-line" />
              </div>
              <p className="hero-subcopy">
                Personalized support to help you heal emotional wounds, release limiting beliefs, and create deeper,
                happier relationships.
              </p>
              <button type="button" className="hero-work-btn" onClick={openBooking}>
                <span>Work With Me</span>
                <ThinArrow />
              </button>
            </div>
          </section>

          {/* ── VSL VIDEO PLAYER ── */}
          <section className="video-section" id="vsl-player">
            <div className="video-frame" onClick={() => setPlaying((p) => !p)}>
              <svg
                className="video-thumb-svg"
                viewBox="0 0 765 309"
                preserveAspectRatio="xMidYMid slice"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id="v-sky" x1="0" y1="0" x2="0.3" y2="1">
                    <stop offset="0%" style={{ stopColor: 'var(--v-sky1)' }} />
                    <stop offset="35%" style={{ stopColor: 'var(--v-sky2)' }} />
                    <stop offset="65%" style={{ stopColor: 'var(--v-sky3)' }} />
                    <stop offset="86%" style={{ stopColor: 'var(--v-sky4)' }} />
                    <stop offset="100%" style={{ stopColor: 'var(--v-sky3)' }} />
                  </linearGradient>
                  <radialGradient id="v-sun" cx="67.5%" cy="67%" r="44%">
                    <stop offset="0%" stopColor="#fffce6" stopOpacity="1" />
                    <stop offset="10%" stopColor="#ffe194" stopOpacity="0.96" />
                    <stop offset="32%" style={{ stopColor: 'var(--v-sky4)' }} stopOpacity="0.72" />
                    <stop offset="68%" style={{ stopColor: 'var(--v-sky3)' }} stopOpacity="0.28" />
                    <stop offset="100%" style={{ stopColor: 'var(--v-sky1)' }} stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="v-r1" x1="0" y1="0" x2="1" y2="0.1">
                    <stop offset="0%" style={{ stopColor: 'var(--v-r1a)' }} />
                    <stop offset="65%" style={{ stopColor: 'var(--v-r1b)' }} />
                    <stop offset="100%" style={{ stopColor: 'var(--v-r1a)' }} />
                  </linearGradient>
                  <linearGradient id="v-r2" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" style={{ stopColor: 'var(--v-r2a)' }} />
                    <stop offset="67%" style={{ stopColor: 'var(--v-r2b)' }} />
                    <stop offset="100%" style={{ stopColor: 'var(--v-r2a)' }} />
                  </linearGradient>
                  <linearGradient id="v-r3" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" style={{ stopColor: 'var(--v-r3a)' }} />
                    <stop offset="66%" style={{ stopColor: 'var(--v-r3b)' }} />
                    <stop offset="100%" style={{ stopColor: 'var(--v-r3a)' }} />
                  </linearGradient>
                  <filter id="v-blur1" x="-5%" y="-10%" width="110%" height="120%">
                    <feGaussianBlur stdDeviation="1.6" />
                  </filter>
                  <filter id="v-sun-blur" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="6" />
                  </filter>
                </defs>

                <rect width="765" height="309" fill="url(#v-sky)" />
                <path
                  d="M-10 148 Q65 132 145 150 T305 170 Q395 182 475 188 T620 174 Q700 156 775 166 L775 309 L-10 309 Z"
                  fill="url(#v-r1)"
                  opacity="0.72"
                  filter="url(#v-blur1)"
                />
                <ellipse cx="516" cy="186" rx="290" ry="130" fill="url(#v-sun)" />
                <circle cx="516" cy="186" r="13" fill="#fff8de" opacity="0.92" filter="url(#v-sun-blur)" />
                <circle cx="516" cy="186" r="8.5" fill="#fffef4" opacity="0.98" />
                <path
                  d="M-10 165 Q58 152 135 178 T290 208 Q378 220 460 216 T625 204 Q705 188 775 198 L775 309 L-10 309 Z"
                  fill="url(#v-r2)"
                  opacity="0.88"
                  filter="url(#v-blur1)"
                />
                <path
                  d="M-10 194 Q88 192 188 222 T395 238 Q498 232 598 244 Q692 250 775 230 L775 309 L-10 309 Z"
                  fill="url(#v-r3)"
                  opacity="0.96"
                />
                <path
                  d="M-10 236 Q128 224 265 250 T548 254 Q678 244 775 252 L775 309 L-10 309 Z"
                  style={{ fill: 'var(--v-fg)' }}
                />
              </svg>

              {/* Play Button */}
              <div className="video-play-overlay" style={{ opacity: playing ? 0 : 1 }}>
                <div className="play-circle">
                  <svg viewBox="0 0 24 24">
                    <polygon points="6,4 20,12 6,20" />
                  </svg>
                </div>
                <div className="video-play-caption">
                  <h3>Coming Soon</h3>
                </div>
              </div>

              {/* Control Bar */}
              <div className="video-controls" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className="vc-btn"
                  aria-label={playing ? 'Pause' : 'Play'}
                  onClick={() => setPlaying((p) => !p)}
                >
                  {playing ? (
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <rect x="6" y="4" width="4" height="16" />
                      <rect x="14" y="4" width="4" height="16" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="6,4 20,12 6,20" />
                    </svg>
                  )}
                </button>
                <span className="vc-time">{formatDuration(seconds)} / 34:59</span>
                <div
                  className="vc-track"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
                    setSeconds(Math.round(ratio * 2099));
                  }}
                >
                  <div className="vc-fill" style={{ width: `${progressPct}%` }} />
                  <div className="vc-knob" style={{ left: `${progressPct}%` }} />
                </div>
                <div className="vc-right">
                  <button type="button" className="vc-btn" aria-label="Volume">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="3,9 7,9 12,4 12,20 7,15 3,15" />
                      <path
                        d="M15.5 8.5a5 5 0 0 1 0 7"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M18.5 5.5a9 9 0 0 1 0 13"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                  <span className="vc-cc">CC</span>
                  <button type="button" className="vc-btn" aria-label="Settings">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="3" />
                      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1Z" />
                    </svg>
                  </button>
                  <button type="button" className="vc-btn" aria-label="Fullscreen">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M8 3H4v4M16 3h4v4M8 21H4v-4M16 21h4v-4" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* ── MID BOOK A CALL CTA ── */}
          <div className="cta-wrap">
            <button type="button" className="book-cta" onClick={openBooking}>
              <svg
                className="cal-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4.5" width="18" height="16.5" rx="2" />
                <line x1="16" y1="2.5" x2="16" y2="6.5" />
                <line x1="8" y1="2.5" x2="8" y2="6.5" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>Book a Call</span>
              <svg
                className="arrow-icon"
                viewBox="0 0 24 14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="1" y1="7" x2="21" y2="7" />
                <polyline points="16 2 22 7 16 12" />
              </svg>
            </button>
          </div>

          {/* ── OAKSUN-STYLE SCROLL-SCRUBBED WORD REVEAL MANIFESTO ── */}
          <section className="manifesto-section" ref={manifestoRef} aria-label="Approach">
            <p className="manifesto-text">
              {MANIFESTO_WORDS.map((word, idx) => (
                <span key={`${word}-${idx}`} className="manifesto-word-wrap">
                  <span
                    className="manifesto-word"
                    ref={(el) => {
                      wordRefs.current[idx] = el;
                    }}
                  >
                    {word}
                  </span>{' '}
                </span>
              ))}
            </p>
          </section>

          {/* ── SERVICES (OakSun-Inspired Sticky Stacking Cards) ── */}
          <section className="services-section" id="services">
            <div className="t-eyebrow">
              <div className="t-eyebrow-line" />
              <span>OFFERINGS</span>
              <div className="t-eyebrow-line" />
            </div>
            <h2 className="t-heading scroll-reveal-heading" ref={registerRevealGroup(0)}>
              {renderRevealWords('Ways We Work Together')}
            </h2>

            <div className="oak-stack">
              {SERVICES.map((svc, idx) => (
                <article
                  key={svc.id}
                  className={`oak-card oak-card-${idx + 1}`}
                  style={{ '--oak-idx': idx }}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                >
                  <div className="oak-card-inner">
                    <div className="oak-card-body">
                      <div className="oak-card-top">
                        <h3 className="oak-card-title scroll-reveal-heading" ref={registerRevealGroup(idx + 1)}>
                          {renderRevealWords(svc.title)}
                        </h3>
                        <span className="oak-card-price">{svc.price}</span>
                      </div>

                      <div className="oak-card-bottom">
                        <p className="oak-card-desc">{svc.description}</p>
                        <button type="button" className="oak-card-cta" onClick={openBooking}>
                          <span>Book Session</span>
                          <ThinArrow />
                        </button>
                      </div>
                    </div>

                    <div className="oak-card-media">
                      <img src={svc.image} alt={svc.title} loading="lazy" />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* ── TESTIMONIALS (Auto-Scroll + Touch Marquee with Blurry Ends) ── */}
          <section className="testimonials" id="testimonials">
            <div className="t-eyebrow">
              <div className="t-eyebrow-line" />
              <span>CLIENT LOVE · @RADHIKAHEALS</span>
              <div className="t-eyebrow-line" />
            </div>

            <h2 className="t-heading scroll-reveal-heading" ref={registerRevealGroup(10)}>
              {renderRevealWords('Client Stories')}
            </h2>

            <div className="t-marquee-wrap">
              <div
                className="t-marquee-viewport"
                ref={marqueeRef}
                onMouseEnter={pauseAutoScroll}
                onMouseLeave={() => scheduleAutoResume(400)}
                onTouchStart={pauseAutoScroll}
                onTouchEnd={() => scheduleAutoResume(1200)}
                onTouchCancel={() => scheduleAutoResume(1200)}
                onWheel={() => {
                  pauseAutoScroll();
                  scheduleAutoResume(1100);
                }}
                onPointerDown={handleMarqueePointerDown}
                onPointerMove={handleMarqueePointerMove}
                onPointerUp={handleMarqueePointerUp}
                onPointerCancel={handleMarqueePointerUp}
              >
                <div className="t-marquee-track" ref={trackRef}>
                  {[...CLIENT_STORIES, ...CLIENT_STORIES].map((item, idx) => (
                    <article
                      key={`${item.id}-${idx}`}
                      className="t-story-card"
                      aria-hidden={idx >= CLIENT_STORIES.length}
                    >
                      <span className="t-story-quote-mark" aria-hidden="true">
                        “
                      </span>
                      <p className="t-story-text">{item.quote}</p>
                      <div className="t-story-footer">
                        <span className="t-story-author">{item.author}</span>
                        <span className="t-story-service">{item.service}</span>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ── BOTTOM LOTUS + MOUNTAIN SCENERY + BOOK A CALL ── */}
        <footer className="bottom-footer">
          <LotusMark className="footer-lotus" />

          <div className="footer-cta-wrap">
            <button type="button" className="book-cta" onClick={openBooking}>
              <svg
                className="cal-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4.5" width="18" height="16.5" rx="2" />
                <line x1="16" y1="2.5" x2="16" y2="6.5" />
                <line x1="8" y1="2.5" x2="8" y2="6.5" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>Book a Call</span>
              <svg
                className="arrow-icon"
                viewBox="0 0 24 14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="1" y1="7" x2="21" y2="7" />
                <polyline points="16 2 22 7 16 12" />
              </svg>
            </button>
          </div>

          <svg className="botanical-left" viewBox="0 0 140 240" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M-4 242 C10 180, 22 120, 38 28" style={{ stroke: 'var(--leaf)' }} strokeWidth="1.4" opacity="0.72" />
            <path d="M4 242 C34 185, 64 138, 96 76" style={{ stroke: 'var(--leaf)' }} strokeWidth="1.2" opacity="0.62" />
            <path d="M0 242 C24 208, 52 184, 86 164" style={{ stroke: 'var(--leaf)' }} strokeWidth="1.3" opacity="0.75" />
            <path d="M37 32 C24 24, 16 14, 18 4 C29 10, 36 20, 37 32 Z" style={{ fill: 'var(--leaf)' }} opacity="0.72" />
            <path d="M34 48 C48 39, 58 30, 62 18 C48 24, 38 34, 34 48 Z" style={{ fill: 'var(--leaf)' }} opacity="0.65" />
            <path d="M29 68 C14 60, 4 50, 6 38 C18 44, 27 55, 29 68 Z" style={{ fill: 'var(--leaf)' }} opacity="0.74" />
            <path d="M25 90 C42 82, 52 72, 54 58 C40 65, 30 76, 25 90 Z" style={{ fill: 'var(--leaf)' }} opacity="0.68" />
            <path d="M19 116 C4 108, -4 96, -2 82 C10 90, 17 102, 19 116 Z" style={{ fill: 'var(--leaf)' }} opacity="0.78" />
            <path d="M14 146 C32 138, 44 128, 46 114 C32 121, 20 132, 14 146 Z" style={{ fill: 'var(--leaf)' }} opacity="0.72" />
            <path d="M94 79 C102 64, 114 55, 126 52 C120 66, 108 75, 94 79 Z" style={{ fill: 'var(--leaf)' }} opacity="0.58" />
            <path d="M84 94 C68 88, 58 78, 60 64 C74 71, 82 81, 84 94 Z" style={{ fill: 'var(--leaf)' }} opacity="0.64" />
            <path d="M74 114 C92 108, 104 98, 108 84 C92 90, 81 101, 74 114 Z" style={{ fill: 'var(--leaf)' }} opacity="0.66" />
            <path d="M62 136 C44 130, 34 118, 38 104 C52 112, 59 123, 62 136 Z" style={{ fill: 'var(--leaf)' }} opacity="0.72" />
            <path d="M50 158 C68 154, 82 146, 86 132 C70 137, 58 146, 50 158 Z" style={{ fill: 'var(--leaf)' }} opacity="0.72" />
            <path d="M38 182 C20 174, 10 162, 14 148 C28 156, 36 168, 38 182 Z" style={{ fill: 'var(--leaf)' }} opacity="0.82" />
            <path d="M74 170 C92 168, 106 160, 110 148 C94 150, 82 158, 74 170 Z" style={{ fill: 'var(--leaf)' }} opacity="0.76" />
            <path d="M52 194 C70 192, 84 184, 88 172 C72 175, 60 183, 52 194 Z" style={{ fill: 'var(--leaf)' }} opacity="0.84" />
            <path d="M24 212 C8 206, -4 194, 0 180 C14 188, 22 199, 24 212 Z" style={{ fill: 'var(--leaf)' }} opacity="0.88" />
          </svg>

          <svg
            className="footer-scenery-svg"
            viewBox="0 0 1024 220"
            preserveAspectRatio="xMidYMax slice"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="p2-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" style={{ stopColor: 'var(--sky-1)' }} stopOpacity="0" />
                <stop offset="28%" style={{ stopColor: 'var(--sky-1)' }} stopOpacity="0.72" />
                <stop offset="68%" style={{ stopColor: 'var(--sky-2)' }} stopOpacity="0.96" />
                <stop offset="100%" style={{ stopColor: 'var(--sky-3)' }} stopOpacity="1" />
              </linearGradient>

              <radialGradient id="p2-sun-halo" cx="78.2%" cy="50%" r="36%">
                <stop offset="0%" stopColor="#FFFDF7" stopOpacity="1" />
                <stop offset="12%" stopColor="#FFE6B8" stopOpacity="0.96" />
                <stop offset="34%" stopColor="#F7BA85" stopOpacity="0.72" />
                <stop offset="68%" style={{ stopColor: 'var(--sky-3)' }} stopOpacity="0.32" />
                <stop offset="100%" style={{ stopColor: 'var(--sky-3)' }} stopOpacity="0" />
              </radialGradient>

              <radialGradient id="p2-sun-bloom" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFDF5" stopOpacity="0.88" />
                <stop offset="28%" stopColor="#FFE3AF" stopOpacity="0.52" />
                <stop offset="65%" stopColor="#F6B27A" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#F6B27A" stopOpacity="0" />
              </radialGradient>

              <linearGradient id="p2-ridge1" x1="0" y1="0" x2="1" y2="0.15">
                <stop offset="0%" style={{ stopColor: 'var(--r1-a)' }} />
                <stop offset="50%" style={{ stopColor: 'var(--r1-b)' }} />
                <stop offset="78%" style={{ stopColor: 'var(--r1-c)' }} />
                <stop offset="100%" style={{ stopColor: 'var(--r1-a)' }} />
              </linearGradient>

              <linearGradient id="p2-ridge2" x1="0" y1="0" x2="1" y2="0.15">
                <stop offset="0%" style={{ stopColor: 'var(--r2-a)' }} />
                <stop offset="52%" style={{ stopColor: 'var(--r2-b)' }} />
                <stop offset="78%" style={{ stopColor: 'var(--r2-c)' }} />
                <stop offset="100%" style={{ stopColor: 'var(--r2-b)' }} />
              </linearGradient>

              <linearGradient id="p2-ridge3" x1="0" y1="0" x2="1" y2="0.15">
                <stop offset="0%" style={{ stopColor: 'var(--r3-a)' }} />
                <stop offset="52%" style={{ stopColor: 'var(--r3-b)' }} />
                <stop offset="78%" style={{ stopColor: 'var(--r3-c)' }} />
                <stop offset="100%" style={{ stopColor: 'var(--r3-b)' }} />
              </linearGradient>

              <linearGradient id="p2-ridge4" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" style={{ stopColor: 'var(--r4-a)' }} />
                <stop offset="52%" style={{ stopColor: 'var(--r4-b)' }} />
                <stop offset="78%" style={{ stopColor: 'var(--r4-c)' }} />
                <stop offset="100%" style={{ stopColor: 'var(--r4-a)' }} />
              </linearGradient>

              <linearGradient id="p2-mist" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" style={{ stopColor: 'var(--sky-2)' }} stopOpacity="0" />
                <stop offset="42%" style={{ stopColor: 'var(--sky-2)' }} stopOpacity="0.45" />
                <stop offset="100%" style={{ stopColor: 'var(--r4-a)' }} stopOpacity="0" />
              </linearGradient>

              <filter id="p2-ridge-tex" x="-5%" y="-15%" width="110%" height="130%">
                <feTurbulence type="fractalNoise" baseFrequency="0.022 0.08" numOctaves="2" seed="7" result="noise" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="9" xChannelSelector="R" yChannelSelector="G" result="disp" />
                <feGaussianBlur in="disp" stdDeviation="1.1" />
              </filter>
              <filter id="p2-ridge-fg" x="-5%" y="-15%" width="110%" height="130%">
                <feTurbulence type="fractalNoise" baseFrequency="0.032 0.1" numOctaves="2" seed="12" result="noise" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="7" xChannelSelector="R" yChannelSelector="G" />
              </filter>
              <filter id="p2-soft1" x="-5%" y="-10%" width="110%" height="120%">
                <feGaussianBlur stdDeviation="2.6" />
              </filter>
            </defs>

            <rect width="1024" height="220" fill="url(#p2-sky)" />

            <path
              d="M-20 48 L45 36 L112 42 L185 32 L258 46 L335 60 L418 54 L495 68 L578 58 L658 72 L742 64 L828 48 L912 38 L985 46 L1044 54 L1044 225 L-20 225 Z"
              fill="url(#p2-ridge1)"
              opacity="0.65"
              filter="url(#p2-ridge-tex)"
            />

            <ellipse className="sun-corona" cx="801" cy="96" rx="390" ry="145" fill="url(#p2-sun-halo)" />
            <circle cx="801" cy="96" r="19" fill="#FFFDF7" opacity="0.98" filter="url(#p2-soft1)" />

            <path
              d="M-20 78 L52 68 L128 84 L205 96 L286 88 L368 108 L452 120 L540 116 L628 128 L712 132 L796 124 L878 112 L958 96 L1044 102 L1044 225 L-20 225 Z"
              fill="url(#p2-ridge2)"
              opacity="0.88"
              filter="url(#p2-ridge-tex)"
            />

            <ellipse cx="801" cy="102" rx="190" ry="68" fill="url(#p2-sun-bloom)" />
            <rect x="0" y="92" width="1024" height="86" fill="url(#p2-mist)" />

            <path
              d="M-20 116 L60 110 L145 126 L232 138 L322 132 L412 148 L504 156 L596 146 L688 158 L778 152 L866 138 L954 126 L1044 134 L1044 225 L-20 225 Z"
              fill="url(#p2-ridge3)"
              opacity="0.95"
              filter="url(#p2-ridge-fg)"
            />

            <path
              d="M-20 152 L72 144 L168 158 L268 170 L372 164 L478 178 L586 174 L692 184 L798 178 L902 164 L992 160 L1044 166 L1044 225 L-20 225 Z"
              fill="url(#p2-ridge4)"
              filter="url(#p2-ridge-fg)"
            />

            <path
              d="M-20 192 L130 184 L285 196 L440 192 L605 200 L775 194 L930 188 L1044 194 L1044 225 L-20 225 Z"
              style={{ fill: 'var(--r5)' }}
              opacity="0.62"
            />
          </svg>
        </footer>
      </main>

      <div className={`vsl-notice${showNotice ? ' show' : ''}`}>
        ▶ Playing VSL Presentation (34:59) — Book your 30-min call below!
      </div>

      <BookingModal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        preloadReady={arrivalDone}
      />
    </>
  );
}
