import { useEffect, useMemo, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import LotusMark from './LotusMark';

const CALENDLY_BASE = 'https://calendly.com/kamathraddhika/30min';

export default function BookingModal({ isOpen, onClose, preloadReady = true }) {
  const { theme } = useTheme();
  const [iframeSrc, setIframeSrc] = useState('');
  const [loaderHidden, setLoaderHidden] = useState(false);
  const fallbackTimerRef = useRef(null);
  const settleTimerRef = useRef(null);
  const calendlyReadyRef = useRef(false);

  const targetSrc = useMemo(() => {
    const params = new URLSearchParams();
    params.set('hide_gdpr_banner', '1');
    params.set('embed_domain', typeof window !== 'undefined' ? (window.location.hostname || 'localhost') : 'localhost');
    params.set('embed_type', 'Inline');

    if (theme === 'fig') {
      params.set('background_color', 'faf7f5');
      params.set('text_color', '2b1622');
      params.set('primary_color', 'c84b31');
    } else {
      params.set('background_color', 'fbf9f4');
      params.set('text_color', '1e1813');
      params.set('primary_color', 'a94a29');
    }

    try {
      const lead = JSON.parse(localStorage.getItem('neuro_aura_lead') || '{}');
      if (lead.name) params.set('name', lead.name);
      if (lead.email) params.set('email', lead.email);
    } catch (_) {}

    return `${CALENDLY_BASE}?${params.toString()}`;
  }, [theme]);

  // Load Calendly at the exact open viewport width so its responsive layout never locks to a hidden/stale size
  useEffect(() => {
    if (!isOpen) return;
    if (iframeSrc !== targetSrc) {
      calendlyReadyRef.current = false;
      setLoaderHidden(false);
      setIframeSrc(targetSrc);
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = setTimeout(() => {
        calendlyReadyRef.current = true;
        setLoaderHidden(true);
      }, 8000);
    } else if (!calendlyReadyRef.current) {
      setLoaderHidden(false);
    }
  }, [isOpen, targetSrc, iframeSrc]);

  // Keep loader visible until Calendly actually renders event_type_viewed (not early page_height blank shell)
  useEffect(() => {
    const onMessage = (e) => {
      if (!e.origin || !e.origin.includes('calendly.com')) return;
      if (e.data && e.data.event === 'calendly.event_type_viewed') {
        clearTimeout(fallbackTimerRef.current);
        clearTimeout(settleTimerRef.current);
        calendlyReadyRef.current = true;
        settleTimerRef.current = setTimeout(() => setLoaderHidden(true), 220);
      }
    };
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      clearTimeout(fallbackTimerRef.current);
      clearTimeout(settleTimerRef.current);
    };
  }, []);

  // Scroll lock + Escape key handling with guaranteed cleanup on unmount
  useEffect(() => {
    if (isOpen) {
      document.documentElement.classList.add('booking-open');
    } else {
      document.documentElement.classList.remove('booking-open');
    }
    return () => {
      document.documentElement.classList.remove('booking-open');
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <div
      className={`booking-modal${isOpen ? ' is-open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bookingModalTitle"
      aria-hidden={!isOpen}
    >
      <div className="booking-backdrop" onClick={onClose} />
      <div className="booking-dialog">
        <div className="booking-header">
          <div className="booking-title-group">
            <LotusMark className="booking-lotus" filledCenter />
            <div>
              <h2 className="booking-title" id="bookingModalTitle">
                Book Your Discovery Call
              </h2>
              <div className="booking-subtitle">30-Minute Private Session · Raddhika Kamath</div>
            </div>
          </div>
          <div className="booking-actions">
            <a href={CALENDLY_BASE} target="_blank" rel="noopener noreferrer" className="booking-external">
              Open in new tab ↗
            </a>
            <button type="button" className="booking-close" onClick={onClose} aria-label="Close booking modal">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>
        <div className="booking-body">
          <div className={`booking-loader${loaderHidden ? ' is-hidden' : ''}`}>
            <LotusMark className="booking-loader-lotus" filledCenter />
            <div className="booking-loader-title">Preparing Your Calendar</div>
            <div className="booking-loader-bar" />
            <div className="booking-loader-text">30-Minute Private Session</div>
          </div>
          {iframeSrc && (
            <iframe
              className="booking-iframe"
              src={iframeSrc}
              title="Schedule a 30-minute call with Raddhika Kamath"
              allow="payment"
              onLoad={() => {
                clearTimeout(settleTimerRef.current);
                settleTimerRef.current = setTimeout(() => {
                  if (!calendlyReadyRef.current) {
                    calendlyReadyRef.current = true;
                    setLoaderHidden(true);
                  }
                }, 700);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
