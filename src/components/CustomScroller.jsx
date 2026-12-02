import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

export default function CustomScroller() {
  const railRef = useRef(null);
  const thumbRef = useRef(null);
  const { pathname } = useLocation();

  const [visible, setVisible] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [thumbStyle, setThumbStyle] = useState({ height: '40px', transform: 'translate3d(0, 0px, 0)' });

  const dragStateRef = useRef({ active: false, startY: 0, startScroll: 0 });
  const scrollTimerRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const updateThumb = () => {
      rafRef.current = null;
      const docH = document.documentElement.scrollHeight;
      const winH = window.innerHeight;
      const maxScroll = docH - winH;

      if (maxScroll <= 2) {
        setVisible(false);
        return;
      }
      setVisible(true);

      const railH = railRef.current?.clientHeight || Math.max(100, winH - 24);
      const thumbH = Math.max(38, Math.round((winH / docH) * railH));
      const maxThumbTop = Math.max(1, railH - thumbH);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const thumbTop = progress * maxThumbTop;

      setThumbStyle({
        height: `${thumbH}px`,
        transform: `translate3d(0, ${thumbTop.toFixed(1)}px, 0)`,
      });
    };

    const scheduleUpdate = () => {
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(updateThumb);
      }
    };

    const onScroll = () => {
      scheduleUpdate();
      setScrolling(true);
      clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = setTimeout(() => setScrolling(false), 650);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('load', scheduleUpdate);

    let ro;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(scheduleUpdate);
      ro.observe(document.body);
    }

    scheduleUpdate();
    const routeTimer = setTimeout(scheduleUpdate, 120);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('load', scheduleUpdate);
      ro?.disconnect();
      clearTimeout(scrollTimerRef.current);
      clearTimeout(routeTimer);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [pathname]);

  useEffect(() => {
    const onMouseMove = (e) => {
      if (!dragStateRef.current.active) return;
      const docH = document.documentElement.scrollHeight;
      const winH = window.innerHeight;
      const maxScroll = docH - winH;
      const railH = railRef.current?.clientHeight || Math.max(100, winH - 24);
      const thumbH = thumbRef.current?.offsetHeight || 40;
      const maxThumbTop = Math.max(1, railH - thumbH);
      const deltaY = e.clientY - dragStateRef.current.startY;
      window.scrollTo({
        top: dragStateRef.current.startScroll + (deltaY / maxThumbTop) * maxScroll,
        behavior: 'auto',
      });
    };

    const onMouseUp = () => {
      if (!dragStateRef.current.active) return;
      dragStateRef.current.active = false;
      setDragging(false);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const handleThumbMouseDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragStateRef.current = {
      active: true,
      startY: e.clientY,
      startScroll: window.scrollY,
    };
    setDragging(true);
  };

  const handleRailClick = (e) => {
    if (e.target === thumbRef.current || !railRef.current) return;
    const rect = railRef.current.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: ratio * maxScroll, behavior: 'smooth' });
  };

  const cls = [
    'custom-scroller',
    visible ? 'is-visible' : '',
    scrolling ? 'is-scrolling' : '',
    dragging ? 'is-dragging' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cls} aria-hidden="true" onClick={handleRailClick}>
      <div className="custom-scroller-rail" ref={railRef}>
        <div
          className="custom-scroller-thumb"
          ref={thumbRef}
          style={thumbStyle}
          onMouseDown={handleThumbMouseDown}
        />
      </div>
    </div>
  );
}
