import LotusMark from './LotusMark';

export default function HeritageDoors({ phase }) {
  if (phase === 'idle') return null;

  const phaseClass =
    phase === 'closing'
      ? 'is-closing'
      : phase === 'entering'
      ? 'is-entering'
      : phase === 'opening'
      ? 'is-opening'
      : '';

  return (
    <div className={`door-stage ${phaseClass}`} aria-hidden="true">
      <div className="door-backdrop" />
      <div className="door-panel door-left">
        <div className="door-coffer door-coffer-top" />
        <div className="door-coffer door-coffer-mid">
          <LotusMark className="door-lotus-etch" etch />
        </div>
        <div className="door-coffer door-coffer-bot" />
        <div className="door-pull">
          <div className="door-pull-plate" />
          <div className="door-pull-ring" />
        </div>
      </div>
      <div className="door-panel door-right">
        <div className="door-coffer door-coffer-top" />
        <div className="door-coffer door-coffer-mid">
          <LotusMark className="door-lotus-etch" etch />
        </div>
        <div className="door-coffer door-coffer-bot" />
        <div className="door-pull">
          <div className="door-pull-plate" />
          <div className="door-pull-ring" />
        </div>
      </div>
    </div>
  );
}
