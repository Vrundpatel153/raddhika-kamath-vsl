import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext({
  theme: 'fig',
  toggleTheme: () => {},
});

const STORAGE_KEY = 'raddhika_theme_palette';

function getInitialTheme() {
  try {
    const q = new URLSearchParams(window.location.search).get('theme');
    if (q === 'fig' || q === 'golden') return q;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'fig' || saved === 'golden') return saved;
  } catch (_) {}
  return 'fig';
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (_) {}
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'fig' ? 'golden' : 'fig'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
