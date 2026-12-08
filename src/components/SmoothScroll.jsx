import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll() {
  const lenisRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.35,
    });
    lenisRef.current = lenis;
    window.__lenis = lenis;

    // Sync Lenis directly with GSAP ScrollTrigger & unified ticker
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Pause Lenis cleanly while booking modal lock is active so modal scroll is isolated
    const mo = new MutationObserver(() => {
      if (document.documentElement.classList.contains('booking-open')) {
        lenis.stop();
      } else {
        lenis.start();
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    // Smooth anchor links (#hero, #services, #testimonials, #vsl-player)
    const onAnchorClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const hash = a.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -96 });
      }
    };
    document.addEventListener('click', onAnchorClick);

    return () => {
      gsap.ticker.remove(tick);
      mo.disconnect();
      document.removeEventListener('click', onAnchorClick);
      lenis.destroy();
      lenisRef.current = null;
      if (window.__lenis === lenis) delete window.__lenis;
    };
  }, []);

  // Recompute bounds and refresh ScrollTrigger cleanly on route transition
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    lenis.scrollTo(0, { immediate: true });
    const t = setTimeout(() => {
      lenis.resize();
      ScrollTrigger.refresh();
    }, 140);
    return () => clearTimeout(t);
  }, [pathname]);

  return null;
}
