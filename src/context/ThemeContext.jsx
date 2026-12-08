import { createContext, useContext, useEffect } from 'react';

const ThemeContext = createContext({
  theme: 'fig',
});

export function ThemeProvider({ children }) {
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'fig');
  }, []);

  return (
    <ThemeContext.Provider value={{ theme: 'fig' }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
