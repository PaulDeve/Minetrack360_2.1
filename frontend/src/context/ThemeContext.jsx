import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [oscuro, setOscuro] = useState(() => {
    const guardado = localStorage.getItem('mt360_theme');
    if (guardado) return guardado === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', oscuro);
    localStorage.setItem('mt360_theme', oscuro ? 'dark' : 'light');
  }, [oscuro]);

  return (
    <ThemeContext.Provider value={{ oscuro, toggleTheme: () => setOscuro((v) => !v) }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
