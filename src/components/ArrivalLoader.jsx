import { useEffect, useState } from 'react';
import LotusMark from './LotusMark';

export default function ArrivalLoader({ onFinish }) {
  const [fading, setFading] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    let minDone = false;
    let pageReady = document.readyState === 'complete';
    let finished = false;

    const complete = () => {
      if (finished) return;
      finished = true;
      setFading(true);
      onFinish?.();
      setTimeout(() => setRemoved(true), 480);
    };

    // Allow full 60fps logo choreography (~1.3s + subtle settle breath) to complete smoothly
    const minTimer = setTimeout(() => {
      minDone = true;
      if (pageReady) complete();
    }, 1650);

    const onLoad = () => {
      pageReady = true;
      if (minDone) complete();
    };

    window.addEventListener('load', onLoad);
    const maxTimer = setTimeout(complete, 2200);

    return () => {
      clearTimeout(minTimer);
      clearTimeout(maxTimer);
      window.removeEventListener('load', onLoad);
    };
  }, [onFinish]);

  if (removed) return null;

  return (
    <div className={`arrival-loader${fading ? ' is-done' : ''}`} aria-hidden="true">
      <div className="arrival-lockup">
        <LotusMark className="arrival-lotus" animated bloom />
        <div className="arrival-brand">
          <span className="arrival-brand-name">Neuro Aura</span>
          <span className="arrival-brand-sub">COACHING</span>
        </div>
      </div>
    </div>
  );
}
