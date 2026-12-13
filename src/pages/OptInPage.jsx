import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import LotusMark from '../components/LotusMark';
import BotanicalLeft from '../components/BotanicalLeft';
import '../styles/optin.css';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal',
];

export default function OptInPage({ arrivalDone, onDoorNavigate }) {
  const { theme } = useTheme();
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [submitting, setSubmitting] = useState(false);
  const [lotusBloom, setLotusBloom] = useState(false);

  const stateGroupRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    document.title = 'Neuro Aura Coaching – Woman Entrepreneur';
  }, []);

  // Trigger header lotus bloom once initial arrival screen clears (or immediately on SPA back nav)
  useEffect(() => {
    if (!arrivalDone) return;
    const timer = setTimeout(() => setLotusBloom(true), 30);
    return () => clearTimeout(timer);
  }, [arrivalDone]);

  // Close custom state dropdown when clicking outside
  useEffect(() => {
    const onDocClick = (e) => {
      if (stateGroupRef.current && !stateGroupRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  // Scroll selected option into view when menu opens
  useEffect(() => {
    if (!dropdownOpen || !menuRef.current) return;
    const selectedEl = menuRef.current.querySelector('.state-option.selected');
    if (selectedEl) selectedEl.scrollIntoView({ block: 'nearest' });
  }, [dropdownOpen]);

  const selectState = (stateName, idx) => {
    setSelectedState(stateName);
    setActiveIndex(idx);
    setDropdownOpen(false);
  };

  const handleStateKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!dropdownOpen) setDropdownOpen(true);
      const nextIdx =
        e.key === 'ArrowDown'
          ? Math.min(activeIndex + 1, INDIAN_STATES.length - 1)
          : Math.max(activeIndex - 1, 0);
      setActiveIndex(nextIdx);
      const optEl = menuRef.current?.children[nextIdx];
      optEl?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && dropdownOpen && activeIndex >= 0) {
      e.preventDefault();
      selectState(INDIAN_STATES[activeIndex], activeIndex);
    } else if (e.key === 'Escape' && dropdownOpen) {
      setDropdownOpen(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    const leadData = {
      name: name.trim(),
      whatsapp: whatsapp.trim(),
      email: email.trim(),
      state: selectedState,
    };

    try {
      localStorage.setItem('neuro_aura_lead', JSON.stringify(leadData));
    } catch (_) {}

    const params = new URLSearchParams({
      name: leadData.name,
      whatsapp: leadData.whatsapp,
      email: leadData.email,
      state: leadData.state,
      theme: theme || 'fig',
    });

    onDoorNavigate(`/vsl?${params.toString()}`, () => {
      setSubmitting(false);
    });
  };

  return (
    <main className="page-canvas optin-page">
      <div className="inner-stage">
        {/* HEADER / LOGO */}
        <header className="header">
          <LotusMark className="logo-lotus" />
          <div className="logo-text">
            <span className="logo-brand">Neuro Aura</span>
            <span className="logo-sub">COACHING</span>
          </div>
        </header>

        {/* RIGHT HERO PORTRAIT */}
        <div className="hero-portrait">
          <img src="/assets/portrait-p1.webp" alt="Raddhika Kamath" />
        </div>

        {/* LEFT HERO COPY */}
        <section className="hero-copy">
          <span className="hero-italic">If you are a</span>
          <h1 className="hero-title">
            Woman<br />
            <em className="nowrap">Entrepreneur...</em>
          </h1>
          <svg className="hero-swoosh" viewBox="0 0 215 14" fill="none">
            <path
              d="M2 10 C42 2, 120 12, 212 3.5"
              style={{ stroke: 'var(--brass)' }}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </svg>
          <div className="hero-pill">THIS PAGE IS JUST FOR YOU</div>
        </section>

        {/* FORM CARD */}
        <section className="form-section">
          <form className="form-card" id="optinForm" onSubmit={handleSubmit}>
            {/* Name * */}
            <div className="input-group">
              <svg
                className="input-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="7.5" r="3.6" />
                <path d="M4.5 20c0-3.9 3.35-6.5 7.5-6.5s7.5 2.6 7.5 6.5" />
              </svg>
              <input
                type="text"
                name="name"
                placeholder="Name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            {/* WhatsApp Number * */}
            <div className="input-group">
              <svg
                className="input-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.6 21.4l4.7-1.2A9.5 9.5 0 1 0 12 2.5Z" />
                <path d="M9.3 9.2c0-.4.35-.75.75-.75.2 0 .4.08.53.22l1.1 1.1c.15.15.2.38.12.58l-.35.75a5.8 5.8 0 0 0 2.45 2.45l.75-.35c.2-.08.43-.03.58.12l1.1 1.1c.14.14.22.33.22.53 0 .4-.35.75-.75.75-3.45 0-6.5-3.05-6.5-6.5Z" />
              </svg>
              <input
                type="tel"
                name="whatsapp"
                placeholder="WhatsApp Number *"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                required
              />
            </div>

            {/* Email * */}
            <div className="input-group">
              <svg
                className="input-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="2.5" y="4.5" width="19" height="15" rx="2.2" />
                <path d="M3 6l9 7 9-7" />
              </svg>
              <input
                type="email"
                name="email"
                placeholder="Email *"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* State * */}
            <div
              ref={stateGroupRef}
              className={`input-group${dropdownOpen ? ' dropdown-open' : ''}`}
              id="stateFieldGroup"
              onClick={(e) => {
                if (
                  e.target === stateGroupRef.current ||
                  e.target.closest('.input-icon') ||
                  e.target.closest('.select-chevron')
                ) {
                  e.stopPropagation();
                  setDropdownOpen((prev) => !prev);
                }
              }}
            >
              <svg
                className="input-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 21s-6.5-6.6-6.5-11.5a6.5 6.5 0 1 1 13 0C18.5 14.4 12 21 12 21Z" />
                <circle cx="12" cy="9.5" r="2.2" />
              </svg>
              <div className="select-wrap" id="stateSelectWrap">
                <input
                  type="text"
                  name="state"
                  className="state-hidden-input"
                  value={selectedState}
                  onChange={() => {}}
                  required
                  tabIndex={-1}
                  aria-hidden="true"
                />
                <button
                  type="button"
                  className={`select-trigger${selectedState ? ' has-value' : ''}`}
                  aria-haspopup="listbox"
                  aria-expanded={dropdownOpen}
                  onClick={(e) => {
                    e.stopPropagation();
                    setDropdownOpen((prev) => !prev);
                  }}
                  onKeyDown={handleStateKeyDown}
                >
                  <span>{selectedState || 'State *'}</span>
                </button>
                <svg
                  className="select-chevron"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
                <div className="state-menu" ref={menuRef} role="listbox" aria-label="State">
                  {INDIAN_STATES.map((stateName, idx) => {
                    const isSelected = selectedState === stateName;
                    const isActive = activeIndex === idx;
                    return (
                      <div
                        key={stateName}
                        className={`state-option${isSelected ? ' selected' : ''}${isActive ? ' active' : ''}`}
                        role="option"
                        aria-selected={isSelected}
                        onClick={(e) => {
                          e.stopPropagation();
                          selectState(stateName, idx);
                        }}
                      >
                        <span>{stateName}</span>
                        <svg
                          className="check-mark"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* CTA BUTTON */}
            <button type="submit" className="cta-btn">
              <span>Change Your Life Patterns Now</span>
              <svg
                className="cta-arrow"
                viewBox="0 0 28 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="1" y1="8" x2="25" y2="8" />
                <polyline points="19 2 26 8 19 14" />
              </svg>
            </button>
          </form>
        </section>
      </div>

      {/* CODED MISTY MOUNTAIN SUNSET SCENERY */}
      <div className="mountain-scenery">
        <BotanicalLeft />
        <svg viewBox="0 0 1200 393" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="p1-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: 'var(--sky-1)' }} stopOpacity="0" />
              <stop offset="28%" style={{ stopColor: 'var(--sky-1)' }} stopOpacity="0.7" />
              <stop offset="65%" style={{ stopColor: 'var(--sky-2)' }} stopOpacity="0.96" />
              <stop offset="100%" style={{ stopColor: 'var(--sky-3)' }} stopOpacity="1" />
            </linearGradient>

            <radialGradient id="p1-sun-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFDF7" stopOpacity="0.96" />
              <stop offset="22%" stopColor="#FFE6B8" stopOpacity="0.75" />
              <stop offset="55%" stopColor="#F7BA85" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#F7BA85" stopOpacity="0" />
            </radialGradient>

            <radialGradient id="p1-sun-bloom" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFDF5" stopOpacity="0.86" />
              <stop offset="30%" stopColor="#FFE3AF" stopOpacity="0.48" />
              <stop offset="68%" stopColor="#F6B27A" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#F6B27A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="p1-ridge1" x1="0" y1="0" x2="1" y2="0.14">
              <stop offset="0%" style={{ stopColor: 'var(--r1-a)' }} />
              <stop offset="45%" style={{ stopColor: 'var(--r1-b)' }} />
              <stop offset="70%" style={{ stopColor: 'var(--r1-c)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--r1-a)' }} />
            </linearGradient>

            <linearGradient id="p1-ridge2" x1="0" y1="0" x2="1" y2="0.12">
              <stop offset="0%" style={{ stopColor: 'var(--r2-a)' }} />
              <stop offset="48%" style={{ stopColor: 'var(--r2-b)' }} />
              <stop offset="70%" style={{ stopColor: 'var(--r2-c)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--r2-b)' }} />
            </linearGradient>

            <linearGradient id="p1-ridge3" x1="0" y1="0" x2="1" y2="0.14">
              <stop offset="0%" style={{ stopColor: 'var(--r3-a)' }} />
              <stop offset="50%" style={{ stopColor: 'var(--r3-b)' }} />
              <stop offset="70%" style={{ stopColor: 'var(--r3-c)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--r3-b)' }} />
            </linearGradient>

            <linearGradient id="p1-ridge4" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" style={{ stopColor: 'var(--r4-a)' }} />
              <stop offset="48%" style={{ stopColor: 'var(--r4-b)' }} />
              <stop offset="70%" style={{ stopColor: 'var(--r4-c)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--r4-a)' }} />
            </linearGradient>

            <linearGradient id="p1-mist" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: 'var(--sky-2)' }} stopOpacity="0" />
              <stop offset="45%" style={{ stopColor: 'var(--sky-2)' }} stopOpacity="0.44" />
              <stop offset="100%" style={{ stopColor: 'var(--r4-a)' }} stopOpacity="0" />
            </linearGradient>

            <filter id="p1-ridge-tex" x="-5%" y="-15%" width="110%" height="130%">
              <feTurbulence type="fractalNoise" baseFrequency="0.02 0.075" numOctaves="2" seed="7" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="9" xChannelSelector="R" yChannelSelector="G" result="disp" />
              <feGaussianBlur in="disp" stdDeviation="1.0" />
            </filter>
            <filter id="p1-ridge-fg" x="-5%" y="-15%" width="110%" height="130%">
              <feTurbulence type="fractalNoise" baseFrequency="0.03 0.09" numOctaves="2" seed="12" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="7" xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <filter id="p1-soft1" x="-5%" y="-10%" width="110%" height="120%">
              <feGaussianBlur stdDeviation="2.0" />
            </filter>
          </defs>

          <rect width="1200" height="393" fill="url(#p1-sky)" />
          <rect className="sky-lightning-flash" width="1200" height="393" fill="#FFEBD6" opacity="0" />

          <path
            d="M-10 198 L25 186 L62 178 L98 164 L138 168 L175 184 L212 192 L248 182 L292 196 L345 215 L402 224 L465 234 L528 242 L592 252 L658 258 L722 256 L785 246 L848 240 L908 228 L964 214 L1018 205 L1070 194 L1122 190 L1168 198 L1210 206 L1210 398 L-10 398 Z"
            fill="url(#p1-ridge1)"
            opacity="0.7"
            filter="url(#p1-ridge-tex)"
          />

          <g className="sun-orb-drift">
            <ellipse className="sun-corona" cx="735" cy="232" rx="155" ry="72" fill="url(#p1-sun-halo)" />
            <g className="sun-rays" transform="translate(735 232)">
              <polygon points="0,0 -115,-85 -75,-105" fill="#FFE8C2" opacity="0.11" />
              <polygon points="0,0 -35,-110 10,-112" fill="#FFE8C2" opacity="0.1" />
              <polygon points="0,0 75,-98 118,-72" fill="#FFE8C2" opacity="0.11" />
            </g>
            <circle cx="735" cy="232" r="16" fill="#FFFDF7" opacity="0.98" filter="url(#p1-soft1)" />
          </g>

          {/* Tiny 3-bird silhouette flock flying left to right */}
          <g className="scenery-birds">
            <g className="scenery-bird" style={{ '--bird-d': '0s' }} transform="translate(0 162)">
              <path d="M-7 2 Q-3.5 -2.5 0 0.8 Q3.5 -2.5 7 2" style={{ stroke: 'var(--r3-a)' }} strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.62" />
            </g>
            <g className="scenery-bird" style={{ '--bird-d': '-0.35s' }} transform="translate(18 153)">
              <path d="M-5.5 1.6 Q-2.8 -2 0 0.6 Q2.8 -2 5.5 1.6" style={{ stroke: 'var(--r3-a)' }} strokeWidth="1.15" strokeLinecap="round" fill="none" opacity="0.54" />
            </g>
            <g className="scenery-bird" style={{ '--bird-d': '-0.7s' }} transform="translate(-14 170)">
              <path d="M-5 1.4 Q-2.5 -1.8 0 0.5 Q2.5 -1.8 5 1.4" style={{ stroke: 'var(--r3-a)' }} strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.48" />
            </g>
          </g>

          <path
            d="M-10 216 L36 206 L88 198 L138 202 L188 214 L240 226 L295 232 L352 246 L418 254 L484 252 L550 264 L615 278 L680 288 L748 292 L815 296 L882 288 L948 274 L1008 262 L1065 246 L1120 236 L1170 240 L1210 246 L1210 398 L-10 398 Z"
            fill="url(#p1-ridge2)"
            opacity="0.88"
            filter="url(#p1-ridge-tex)"
          />

          <ellipse className="sun-orb-drift" cx="735" cy="238" rx="90" ry="40" fill="url(#p1-sun-bloom)" />
          <rect x="0" y="210" width="1200" height="145" fill="url(#p1-mist)" />

          <path
            d="M-10 250 L44 244 L98 250 L152 258 L210 266 L272 282 L338 288 L405 282 L470 294 L538 308 L606 318 L675 322 L742 326 L808 328 L875 320 L938 306 L998 292 L1056 276 L1112 268 L1164 274 L1210 280 L1210 398 L-10 398 Z"
            fill="url(#p1-ridge3)"
            opacity="0.94"
            filter="url(#p1-ridge-fg)"
          />

          <path
            d="M-10 296 L52 288 L118 296 L186 308 L258 318 L334 326 L412 322 L492 332 L572 342 L652 348 L730 354 L810 350 L888 338 L964 322 L1038 312 L1116 308 L1210 316 L1210 398 L-10 398 Z"
            fill="url(#p1-ridge4)"
            filter="url(#p1-ridge-fg)"
          />

          <path
            d="M-10 342 L95 336 L210 350 L335 358 L465 354 L595 366 L735 368 L875 358 L1015 346 L1135 348 L1210 354 L1210 398 L-10 398 Z"
            style={{ fill: 'var(--r5)' }}
            opacity="0.56"
          />
        </svg>
      </div>
    </main>
  );
}
