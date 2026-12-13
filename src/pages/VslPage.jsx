import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import LotusMark from '../components/LotusMark';
import BookingModal from '../components/BookingModal';
import { CLIENT_STORIES, SERVICES } from '../data/offerings';
import '../styles/vsl.css';

gsap.registerPlugin(ScrollTrigger);

const MANIFESTO_WORDS =
  'Real inner work goes beyond surface advice, shifting deep subconscious patterns so you can build calmer, happier relationships.'.split(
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

const VSL_YT_ID = 'AqcGvqJ1D20';

export default function VslPage({ arrivalDone, doorPhase }) {
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState('#vsl-player');
  const [navLotusBloom, setNavLotusBloom] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);

  const pageRef = useRef(null);
  const marqueeRef = useRef(null);
  const trackRef = useRef(null);
  const marqueeTweenRef = useRef(null);
  const resumeTimerRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startProgress: 0 });

  const manifestoRef = useRef(null);

  const ytHostRef = useRef(null);
  const ytPlayerRef = useRef(null);
  const hasStartedRef = useRef(false);
  const prebufferedRef = useRef(false);
  const prebufferTimerRef = useRef(null);

  const [hasStarted, setHasStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const isFullscreenRef = useRef(false);
  const playingRef = useRef(false);
  const captionsOnRef = useRef(false);

  useEffect(() => {
    isFullscreenRef.current = isFullscreen;
  }, [isFullscreen]);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    captionsOnRef.current = captionsOn;
  }, [captionsOn]);

  useEffect(() => {
    document.title = 'Raddhika Kamath – Relationship Coach & Tarot Reader';
  }, []);

  // GSAP + ScrollTrigger synced with Lenis smooth scrolling
  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Word-by-word scroll scrub on approach manifesto
      if (manifestoRef.current) {
        const mWords = manifestoRef.current.querySelectorAll('.manifesto-word');
        gsap.fromTo(
          mWords,
          { opacity: 0.16, y: 6 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.05,
            ease: 'none',
            scrollTrigger: {
              trigger: manifestoRef.current,
              start: 'top 86%',
              end: 'bottom 42%',
              scrub: 0.55,
            },
          }
        );
      }

      // 2. Word-by-word scroll reveal on all section & card headings
      gsap.utils.toArray('.scroll-reveal-heading').forEach((heading) => {
        const words = heading.querySelectorAll('.reveal-word');
        if (!words.length) return;
        gsap.fromTo(
          words,
          { opacity: 0.22, y: 6 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.08,
            ease: 'none',
            scrollTrigger: {
              trigger: heading,
              start: 'top 94%',
              end: 'top 72%',
              scrub: 0.35,
            },
          }
        );
      });

      // 3. Video frame smooth scale entrance on scroll
      gsap.fromTo(
        '.video-frame',
        { y: 20, scale: 0.975, opacity: 0.92 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.video-section',
            start: 'top 88%',
            once: true,
          },
        }
      );

      // 4. Sticky stacking deck scale depth only as next card rises to overlap (avoid filter:brightness from 'none')
      const cards = gsap.utils.toArray('.oak-card');
      cards.forEach((card, idx) => {
        const next = cards[idx + 1];
        if (!next) return;
        gsap.fromTo(
          card,
          { scale: 1, opacity: 1 },
          {
            scale: 0.968,
            opacity: 0.9,
            ease: 'none',
            scrollTrigger: {
              trigger: next,
              start: 'top 56%',
              end: 'top 20%',
              scrub: true,
            },
          }
        );
      });

      // 5. Hairline eyebrow draw triggers
      gsap.utils.toArray('.t-eyebrow-line').forEach((line) => {
        gsap.fromTo(
          line,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.75,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: line,
              start: 'top 92%',
              once: true,
            },
          }
        );
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // GSAP GPU-composited infinite auto-scroll marquee with touch/drag & hover pause
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const tween = gsap.to(track, {
      xPercent: -50,
      duration: 28,
      ease: 'none',
      repeat: -1,
    });
    marqueeTweenRef.current = tween;

    return () => {
      clearTimeout(resumeTimerRef.current);
      tween.kill();
      marqueeTweenRef.current = null;
    };
  }, []);

  const pauseAutoScroll = () => {
    clearTimeout(resumeTimerRef.current);
    marqueeTweenRef.current?.pause();
  };

  const scheduleAutoResume = (delay = 700) => {
    clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      marqueeTweenRef.current?.play();
    }, delay);
  };

  const handleMarqueePointerDown = (e) => {
    const tween = marqueeTweenRef.current;
    const viewport = marqueeRef.current;
    if (!tween || !viewport) return;
    pauseAutoScroll();
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startProgress: tween.progress(),
    };
    viewport.setPointerCapture?.(e.pointerId);
  };

  const handleMarqueePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const tween = marqueeTweenRef.current;
    const track = trackRef.current;
    if (!tween || !track) return;
    const halfWidth = track.offsetWidth / 2 || 1;
    const dx = e.clientX - dragRef.current.startX;
    tween.progress(gsap.utils.wrap(0, 1, dragRef.current.startProgress - dx / halfWidth));
  };

  const handleMarqueePointerUp = (e) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    marqueeRef.current?.releasePointerCapture?.(e.pointerId);
    scheduleAutoResume(800);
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

  // Pre-initialize YouTube player silently behind thumbnail ONLY after arrival & doors clear (0 frame lag)
  useEffect(() => {
    if (!arrivalDone || doorPhase !== 'idle') return;
    if (ytPlayerRef.current) return;
    let cancelled = false;

    const mountPlayer = () => {
      if (cancelled || !ytHostRef.current || ytPlayerRef.current || !window.YT?.Player) return;

      ytPlayerRef.current = new window.YT.Player(ytHostRef.current, {
        width: '100%',
        height: '100%',
        videoId: VSL_YT_ID,
        host: 'https://www.youtube-nocookie.com',
        playerVars: {
          autoplay: 0,
          cc_load_policy: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;
            const player = event.target;
            ytPlayerRef.current = player;
            try {
              if (!captionsOnRef.current) {
                player.unloadModule?.('captions');
                player.unloadModule?.('cc');
              }
            } catch {
              // Ignore caption module unload error
            }

            if (hasStartedRef.current) {
              player.unMute();
              player.playVideo();
              return;
            }

            // Silent muted pre-buffer behind poster for instant first-click playback
            try {
              player.mute();
              player.playVideo();
            } catch {
              // Ignore autoplay restriction if browser blocks muted background buffer
            }
          },
          onApiChange: (event) => {
            if (cancelled || captionsOnRef.current) return;
            try {
              event.target?.unloadModule?.('captions');
              event.target?.unloadModule?.('cc');
            } catch {
              // Ignore caption module unload error
            }
          },
          onStateChange: (event) => {
            if (cancelled || !window.YT?.PlayerState) return;
            const { PLAYING, PAUSED, ENDED } = window.YT.PlayerState;
            const player = event.target;

            if (event.data === PLAYING) {
              if (!captionsOnRef.current) {
                try {
                  player.unloadModule?.('captions');
                  player.unloadModule?.('cc');
                } catch {
                  // Ignore caption module unload error
                }
              }
              if (!hasStartedRef.current) {
                if (!prebufferedRef.current && !prebufferTimerRef.current) {
                  prebufferTimerRef.current = setTimeout(() => {
                    prebufferTimerRef.current = null;
                    if (cancelled || hasStartedRef.current) return;
                    prebufferedRef.current = true;
                    try {
                      player.pauseVideo();
                      player.seekTo(0, true);
                      player.unMute();
                    } catch {
                      // Ignore cleanup error
                    }
                  }, 1800);
                }
                return;
              }
              setPlaying(true);
            } else if (event.data === PAUSED || event.data === ENDED) {
              if (hasStartedRef.current) {
                setPlaying(false);
              }
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      mountPlayer();
    } else {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === 'function') prevReady();
        mountPlayer();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        document.head.appendChild(tag);
      }
    }

    return () => {
      cancelled = true;
    };
  }, [arrivalDone, doorPhase]);

  useEffect(() => {
    return () => {
      if (prebufferTimerRef.current) {
        clearTimeout(prebufferTimerRef.current);
        prebufferTimerRef.current = null;
      }
      try {
        ytPlayerRef.current?.destroy?.();
      } catch {
        // Ignore destroy error
      }
      ytPlayerRef.current = null;
    };
  }, []);

  const handleVslToggle = () => {
    if (prebufferTimerRef.current) {
      clearTimeout(prebufferTimerRef.current);
      prebufferTimerRef.current = null;
    }

    const player = ytPlayerRef.current;

    if (!hasStartedRef.current) {
      hasStartedRef.current = true;
      setHasStarted(true);
      setPlaying(true);
      setMuted(false);
      if (player) {
        try {
          if (!prebufferedRef.current) {
            player.seekTo(0, true);
          }
          player.unMute();
          player.playVideo();
        } catch {
          // Ignore YT command error
        }
      }
      return;
    }

    if (playing) {
      setPlaying(false);
      try {
        player?.pauseVideo?.();
      } catch {
        // Ignore YT command error
      }
    } else {
      setPlaying(true);
      try {
        player?.playVideo?.();
      } catch {
        // Ignore YT command error
      }
    }
  };

  const handleToggleMute = (e) => {
    e.stopPropagation();
    const player = ytPlayerRef.current;
    if (!player) return;
    try {
      if (muted) {
        player.unMute();
        setMuted(false);
      } else {
        player.mute();
        setMuted(true);
      }
    } catch {
      // Ignore YT command error
    }
  };

  const enterFullscreen = () => {
    if (isFullscreenRef.current) return;
    isFullscreenRef.current = true;
    setIsFullscreen(true);
    document.body.style.overflow = 'hidden';
    if (!window.history.state?.vslFullscreen) {
      window.history.pushState({ vslFullscreen: true }, '');
    }
  };

  const exitFullscreen = (fromPopstate = false) => {
    if (!isFullscreenRef.current) return;
    isFullscreenRef.current = false;
    setIsFullscreen(false);
    document.body.style.overflow = '';
    if (!fromPopstate && window.history.state?.vslFullscreen) {
      window.history.back();
    }
  };

  const handleToggleFullscreen = (e) => {
    e.stopPropagation();
    if (isFullscreenRef.current) {
      exitFullscreen(false);
    } else {
      enterFullscreen();
    }
  };

  const handleCloseFullscreen = (e) => {
    e.stopPropagation();
    try {
      ytPlayerRef.current?.pauseVideo?.();
    } catch {
      // Ignore YT pause error
    }
    setPlaying(false);
    exitFullscreen(false);
  };

  // Intercept phone back button / swipe-back while fullscreen is active:
  // 1st back pauses video & reveals pause screen + close button; 2nd back exits fullscreen.
  useEffect(() => {
    const onPopState = () => {
      if (!isFullscreenRef.current) return;
      if (playingRef.current) {
        try {
          ytPlayerRef.current?.pauseVideo?.();
        } catch {
          // Ignore YT pause error
        }
        setPlaying(false);
        window.history.pushState({ vslFullscreen: true }, '');
      } else {
        exitFullscreen(true);
      }
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isFullscreenRef.current) {
        if (playingRef.current) {
          try {
            ytPlayerRef.current?.pauseVideo?.();
          } catch {
            // Ignore YT pause error
          }
          setPlaying(false);
        } else {
          exitFullscreen(false);
        }
      }
    };

    window.addEventListener('popstate', onPopState);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, []);

  const handleToggleCaptions = (e) => {
    e.stopPropagation();
    const player = ytPlayerRef.current;
    const next = !captionsOn;
    captionsOnRef.current = next;
    setCaptionsOn(next);
    if (!player) return;
    try {
      if (next) {
        player.loadModule?.('captions');
        player.loadModule?.('cc');
      } else {
        player.unloadModule?.('captions');
        player.unloadModule?.('cc');
      }
    } catch {
      // Ignore YT caption module error
    }
  };

  const openBooking = (e) => {
    if (e) e.preventDefault();
    setBookingOpen(true);
  };

  return (
    <>
      <main className={`page-canvas vsl-page${isFullscreen ? ' is-fullscreen-open' : ''}`} ref={pageRef}>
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
                    Watch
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
              <img src="/assets/portrait-p2.webp" alt="Raddhika Kamath" />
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
            </div>
          </section>

          {/* ── VSL VIDEO PLAYER ── */}
          <section className="video-section" id="vsl-player">
            <div
              className={`video-frame${hasStarted ? ' is-started' : ''}${playing ? ' is-playing' : ''}${isFullscreen ? ' is-fullscreen' : ''}`}
              onClick={handleVslToggle}
              role="button"
              tabIndex={0}
              aria-label={playing ? 'Pause VSL video' : 'Play VSL video'}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  handleVslToggle();
                }
              }}
            >
              {/* YouTube nocookie iframe mounted behind poster for instant pre-buffered start */}
              <div className="vsl-yt-wrap" aria-hidden={!hasStarted}>
                <div ref={ytHostRef} className="vsl-yt-host" />
              </div>

              {/* Custom WebP thumbnail visible in base state before first click */}
              <img
                src="/assets/vsl-thumb.webp?v=5"
                alt="Raddhika Kamath Relationship Coaching Video"
                className="vsl-poster"
                draggable={false}
              />

              {/* Transparent surface so pressing anywhere on VSL window toggles Play/Pause */}
              <div className="vsl-click-surface" />

              {/* Centered 3D theme Play/Pause button (auto-hides immediately when playing) */}
              <div className="video-play-overlay" aria-hidden={playing}>
                <span className="play-circle">
                  {playing ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <rect x="6.5" y="5" width="3.8" height="14" rx="1.2" />
                      <rect x="13.7" y="5" width="3.8" height="14" rx="1.2" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <polygon points="7,4.5 19.5,12 7,19.5" />
                    </svg>
                  )}
                </span>
              </div>

              {/* Open-source (Bootstrap Icons MIT) hand tap prompt every 3s before first play */}
              {!hasStarted && (
                <div className="vsl-tap-hand" aria-hidden="true">
                  <span className="vsl-tap-spark" />
                  <svg viewBox="0 0 16 16" className="vsl-tap-hand-svg">
                    <path d="M8.5 1.75v2.716l.047-.002c.312-.012.742-.016 1.051.046.28.056.543.18.738.288.273.152.456.385.56.642l.132-.012c.312-.024.794-.038 1.158.108.37.148.689.487.88.716q.113.137.195.248h.582a2 2 0 0 1 1.99 2.199l-.272 2.715a3.5 3.5 0 0 1-.444 1.389l-1.395 2.441A1.5 1.5 0 0 1 12.42 16H6.118a1.5 1.5 0 0 1-1.342-.83l-1.215-2.43L1.07 8.589a1.517 1.517 0 0 1 2.373-1.852L5 8.293V1.75a1.75 1.75 0 0 1 3.5 0" />
                  </svg>
                </div>
              )}

              {/* Fullscreen Pause-Screen Close button (top-right, hidden while playing) */}
              {isFullscreen && (
                <button
                  type="button"
                  className="vsl-fs-close"
                  onClick={handleCloseFullscreen}
                  aria-label="Close fullscreen video"
                  tabIndex={playing ? -1 : 0}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}

              {/* Compact theme sound + fullscreen controls shown when paused after start */}
              {hasStarted && (
                <div className="vsl-corner-controls" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className={`vsl-ctrl-pill vsl-ctrl-cc${captionsOn ? ' is-active' : ''}`}
                    onClick={handleToggleCaptions}
                    aria-label={captionsOn ? 'Hide captions' : 'Show captions'}
                    aria-pressed={captionsOn}
                    tabIndex={playing ? -1 : 0}
                  >
                    CC
                  </button>

                  <button
                    type="button"
                    className="vsl-ctrl-pill"
                    onClick={handleToggleMute}
                    aria-label={muted ? 'Unmute video' : 'Mute video'}
                    tabIndex={playing ? -1 : 0}
                  >
                    {muted ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                        <line x1="23" y1="9" x2="17" y2="15" />
                        <line x1="17" y1="9" x2="23" y2="15" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                      </svg>
                    )}
                  </button>

                  <button
                    type="button"
                    className="vsl-ctrl-pill"
                    onClick={handleToggleFullscreen}
                    aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                    tabIndex={playing ? -1 : 0}
                  >
                    {isFullscreen ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                      </svg>
                    )}
                  </button>
                </div>
              )}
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
              <span>Book Clarity Call</span>
              <ThinArrow />
            </button>
          </div>

          {/* ── OAKSUN-STYLE SCROLL-SCRUBBED WORD REVEAL MANIFESTO ── */}
          <section className="manifesto-section" ref={manifestoRef} aria-label="Approach">
            <p className="manifesto-text">
              {MANIFESTO_WORDS.map((word, idx) => (
                <span key={`${word}-${idx}`} className="manifesto-word-wrap">
                  <span className="manifesto-word">{word}</span>{' '}
                </span>
              ))}
            </p>
          </section>

          {/* ── SERVICES (OakSun-Inspired Sticky Stacking Cards) ── */}
          <section className="services-section" id="services">
            <div className="services-sticky-head">
              <div className="t-eyebrow">
                <div className="t-eyebrow-line" />
                <span>OFFERINGS</span>
                <div className="t-eyebrow-line" />
              </div>
              <h2 className="t-heading scroll-reveal-heading">
                {renderRevealWords('Ways We Work Together')}
              </h2>
            </div>

            <div className="oak-stack">
              {SERVICES.map((svc, idx) => (
                <article
                  key={svc.id}
                  className={`oak-card oak-card-${idx + 1}`}
                  style={{ '--oak-idx': idx }}
                >
                  <div className="oak-card-inner">
                    <div className="oak-card-body">
                      <div className="oak-card-top">
                        <h3 className="oak-card-title scroll-reveal-heading">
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
              <span className="t-eyebrow-label">CLIENT LOVE</span>
              <span className="t-eyebrow-dot" aria-hidden="true">·</span>
              <a
                className="t-ig-link"
                href="https://www.instagram.com/radhikaheals/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow @radhikaheals on Instagram"
              >
                <svg
                  className="t-ig-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                  <circle cx="12" cy="12" r="4.2" />
                  <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
                </svg>
                <span className="t-ig-handle">
                  <span className="t-ig-at">@</span>radhikaheals
                </span>
              </a>
              <div className="t-eyebrow-line" />
            </div>

            <h2 className="t-heading scroll-reveal-heading">
              {renderRevealWords('Client Stories')}
            </h2>

            <div className="t-marquee-wrap">
              <div
                className="t-marquee-viewport"
                ref={marqueeRef}
                onMouseEnter={pauseAutoScroll}
                onMouseLeave={() => scheduleAutoResume(350)}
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
              <span>Reserve Session</span>
              <ThinArrow />
            </button>
          </div>

          <svg className="botanical-left" viewBox="0 0 140 240" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <g className="botanical-branch botanical-b1">
              <path d="M-4 242 C10 180, 22 120, 38 28" style={{ stroke: 'var(--leaf)' }} strokeWidth="1.4" opacity="0.72" />
              <path className="botanical-leaf botanical-leaf-l" style={{ fill: 'var(--leaf)', '--leaf-d': '0s' }} d="M37 32 C24 24, 16 14, 18 4 C29 10, 36 20, 37 32 Z" opacity="0.72" />
              <path className="botanical-leaf botanical-leaf-r" style={{ fill: 'var(--leaf)', '--leaf-d': '-0.5s' }} d="M34 48 C48 39, 58 30, 62 18 C48 24, 38 34, 34 48 Z" opacity="0.65" />
              <path className="botanical-leaf botanical-leaf-l" style={{ fill: 'var(--leaf)', '--leaf-d': '-1.1s' }} d="M29 68 C14 60, 4 50, 6 38 C18 44, 27 55, 29 68 Z" opacity="0.74" />
              <path className="botanical-leaf botanical-leaf-r" style={{ fill: 'var(--leaf)', '--leaf-d': '-1.7s' }} d="M25 90 C42 82, 52 72, 54 58 C40 65, 30 76, 25 90 Z" opacity="0.68" />
              <path className="botanical-leaf botanical-leaf-l" style={{ fill: 'var(--leaf)', '--leaf-d': '-2.2s' }} d="M19 116 C4 108, -4 96, -2 82 C10 90, 17 102, 19 116 Z" opacity="0.78" />
              <path className="botanical-leaf botanical-leaf-r" style={{ fill: 'var(--leaf)', '--leaf-d': '-2.8s' }} d="M14 146 C32 138, 44 128, 46 114 C32 121, 20 132, 14 146 Z" opacity="0.72" />
            </g>
            <g className="botanical-branch botanical-b2">
              <path d="M4 242 C34 185, 64 138, 96 76" style={{ stroke: 'var(--leaf)' }} strokeWidth="1.2" opacity="0.62" />
              <path className="botanical-leaf botanical-leaf-r" style={{ fill: 'var(--leaf)', '--leaf-d': '-0.3s' }} d="M94 79 C102 64, 114 55, 126 52 C120 66, 108 75, 94 79 Z" opacity="0.58" />
              <path className="botanical-leaf botanical-leaf-l" style={{ fill: 'var(--leaf)', '--leaf-d': '-0.9s' }} d="M84 94 C68 88, 58 78, 60 64 C74 71, 82 81, 84 94 Z" opacity="0.64" />
              <path className="botanical-leaf botanical-leaf-r" style={{ fill: 'var(--leaf)', '--leaf-d': '-1.5s' }} d="M74 114 C92 108, 104 98, 108 84 C92 90, 81 101, 74 114 Z" opacity="0.66" />
              <path className="botanical-leaf botanical-leaf-l" style={{ fill: 'var(--leaf)', '--leaf-d': '-2.1s' }} d="M62 136 C44 130, 34 118, 38 104 C52 112, 59 123, 62 136 Z" opacity="0.72" />
              <path className="botanical-leaf botanical-leaf-r" style={{ fill: 'var(--leaf)', '--leaf-d': '-2.7s' }} d="M50 158 C68 154, 82 146, 86 132 C70 137, 58 146, 50 158 Z" opacity="0.72" />
              <path className="botanical-leaf botanical-leaf-l" style={{ fill: 'var(--leaf)', '--leaf-d': '-3.3s' }} d="M38 182 C20 174, 10 162, 14 148 C28 156, 36 168, 38 182 Z" opacity="0.82" />
            </g>
            <g className="botanical-branch botanical-b3">
              <path d="M0 242 C24 208, 52 184, 86 164" style={{ stroke: 'var(--leaf)' }} strokeWidth="1.3" opacity="0.75" />
              <path className="botanical-leaf botanical-leaf-r" style={{ fill: 'var(--leaf)', '--leaf-d': '-0.7s' }} d="M74 170 C92 168, 106 160, 110 148 C94 150, 82 158, 74 170 Z" opacity="0.76" />
              <path className="botanical-leaf botanical-leaf-r" style={{ fill: 'var(--leaf)', '--leaf-d': '-1.9s' }} d="M52 194 C70 192, 84 184, 88 172 C72 175, 60 183, 52 194 Z" opacity="0.84" />
              <path className="botanical-leaf botanical-leaf-l" style={{ fill: 'var(--leaf)', '--leaf-d': '-2.6s' }} d="M24 212 C8 206, -4 194, 0 180 C14 188, 22 199, 24 212 Z" opacity="0.88" />
            </g>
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

              <radialGradient id="p2-sun-halo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFDF7" stopOpacity="1" />
                <stop offset="14%" stopColor="#FFE6B8" stopOpacity="0.96" />
                <stop offset="36%" stopColor="#F7BA85" stopOpacity="0.72" />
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
            <rect className="sky-lightning-flash" width="1024" height="220" fill="#FFEBD6" opacity="0" />

            <path
              d="M-20 48 L45 36 L112 42 L185 32 L258 46 L335 60 L418 54 L495 68 L578 58 L658 72 L742 64 L828 48 L912 38 L985 46 L1044 54 L1044 225 L-20 225 Z"
              fill="url(#p2-ridge1)"
              opacity="0.65"
              filter="url(#p2-ridge-tex)"
            />

            <g className="sun-orb-drift">
              <ellipse className="sun-corona" cx="648" cy="86" rx="340" ry="135" fill="url(#p2-sun-halo)" />
              <g className="sun-rays" transform="translate(648 86)">
                <polygon points="0,0 -175,-120 -115,-145" fill="#FFE8C2" opacity="0.18" />
                <polygon points="0,0 -45,-155 20,-155" fill="#FFE8C2" opacity="0.15" />
                <polygon points="0,0 105,-140 165,-105" fill="#FFE8C2" opacity="0.18" />
              </g>
              <circle cx="648" cy="86" r="18.5" fill="#FFFDF7" opacity="0.98" filter="url(#p2-soft1)" />
            </g>

            <path
              d="M-20 78 L52 68 L128 84 L205 96 L286 88 L368 108 L452 120 L540 116 L628 128 L712 132 L796 124 L878 112 L958 96 L1044 102 L1044 225 L-20 225 Z"
              fill="url(#p2-ridge2)"
              opacity="0.88"
              filter="url(#p2-ridge-tex)"
            />

            <ellipse className="sun-orb-drift" cx="648" cy="92" rx="190" ry="68" fill="url(#p2-sun-bloom)" />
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

      <BookingModal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        preloadReady={arrivalDone}
      />
    </>
  );
}
