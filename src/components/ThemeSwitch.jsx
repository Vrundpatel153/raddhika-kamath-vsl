import { useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const LABELS = {
  golden: 'Golden Alchemy & Raw Linen',
  fig: 'Black Fig & Smoked Persimmon + Brass',
};

export default function ThemeSwitch() {
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const isVsl = pathname.startsWith('/vsl');

  return (
    <button
      type="button"
      className={`theme-switch${isVsl ? ' on-vsl' : ''}`}
      onClick={toggleTheme}
      aria-label="Switch color palette"
      data-label={LABELS[theme] || LABELS.fig}
    />
  );
}
