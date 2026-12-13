import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import ArrivalLoader from './components/ArrivalLoader';
import HeritageDoors from './components/HeritageDoors';
import SmoothScroll from './components/SmoothScroll';
import OptInPage from './pages/OptInPage';
import VslPage from './pages/VslPage';

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const navType = useNavigationType();

  const directVslEntry = location.pathname === '/vsl' || location.pathname === '/page2-vsl.html';
  const [arrivalDone, setArrivalDone] = useState(false);
  const [doorPhase, setDoorPhase] = useState(() => (directVslEntry ? 'entering' : 'idle'));
  const directVslDoorRef = useRef(directVslEntry);

  const timersRef = useRef([]);
  const rafsRef = useRef([]);
  const isFirstMountRef = useRef(true);

  const clearDoorAnimations = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    rafsRef.current.forEach(cancelAnimationFrame);
    rafsRef.current = [];
    document.documentElement.classList.remove('doors-closing', 'doors-entering', 'doors-opening');
  }, []);

  // Reset doors cleanly whenever user navigates via browser Back/Forward (skip initial mount POP)
  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    if (navType === 'POP') {
      clearDoorAnimations();
      setDoorPhase('idle');
      window.scrollTo(0, 0);
    }
  }, [location.key, navType, clearDoorAnimations]);

  useEffect(() => {
    if (directVslDoorRef.current) {
      document.documentElement.classList.add('doors-entering');
    }
    return clearDoorAnimations;
  }, [clearDoorAnimations]);

  const handleDoorNavigate = useCallback(
    (targetUrl, onResetSubmitting) => {
      clearDoorAnimations();
      setDoorPhase('ready');

      const r1 = requestAnimationFrame(() => {
        const r2 = requestAnimationFrame(() => {
          document.documentElement.classList.add('doors-closing');
          setDoorPhase('closing');
        });
        rafsRef.current.push(r2);
      });
      rafsRef.current.push(r1);

      const tNav = setTimeout(() => {
        document.documentElement.classList.remove('doors-closing');
        document.documentElement.classList.add('doors-entering');
        setDoorPhase('entering');
        navigate(targetUrl);
        onResetSubmitting?.();
        window.scrollTo(0, 0);

        const r3 = requestAnimationFrame(() => {
          const r4 = requestAnimationFrame(() => {
            document.documentElement.classList.remove('doors-entering');
            document.documentElement.classList.add('doors-opening');
            setDoorPhase('opening');
          });
          rafsRef.current.push(r4);
        });
        rafsRef.current.push(r3);

        const tDone = setTimeout(() => {
          document.documentElement.classList.remove('doors-opening');
          setDoorPhase('idle');
        }, 1200);
        timersRef.current.push(tDone);
      }, 760);

      timersRef.current.push(tNav);
    },
    [clearDoorAnimations, navigate]
  );

  const handleArrivalFinish = useCallback(() => {
    setArrivalDone(true);
    if (!directVslDoorRef.current) return;
    directVslDoorRef.current = false;

    // Wait until ArrivalLoader's fade-out completes, then run a quick, lag-free door opening
    const tOpen = setTimeout(() => {
      const r1 = requestAnimationFrame(() => {
        const r2 = requestAnimationFrame(() => {
          document.documentElement.classList.remove('doors-entering');
          document.documentElement.classList.add('doors-opening');
          setDoorPhase('opening');
        });
        rafsRef.current.push(r2);
      });
      rafsRef.current.push(r1);

      const tDone = setTimeout(() => {
        document.documentElement.classList.remove('doors-opening');
        setDoorPhase('idle');
      }, 760);
      timersRef.current.push(tDone);
    }, 380);
    timersRef.current.push(tOpen);
  }, []);

  return (
    <>
      <SmoothScroll />
      <ArrivalLoader onFinish={handleArrivalFinish} />
      <HeritageDoors phase={doorPhase} />

      <Routes>
        <Route
          path="/"
          element={<OptInPage arrivalDone={arrivalDone} onDoorNavigate={handleDoorNavigate} />}
        />
        <Route
          path="/vsl"
          element={<VslPage arrivalDone={arrivalDone} doorPhase={doorPhase} />}
        />
        <Route path="/page2-vsl.html" element={<Navigate to="/vsl" replace />} />
        <Route path="/page1-optin.html" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
