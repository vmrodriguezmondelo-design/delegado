import { createContext, useState, useEffect } from 'react';

export const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(() => {
    // Check localStorage or system preference
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [teamColors, setTeamColors] = useState({
    local: '#2563eb', // Blue
    rival: '#dc2626',  // Red
  });

  useEffect(() => {
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Update CSS variables when team colors change
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-local', teamColors.local);
    root.style.setProperty('--color-rival', teamColors.rival);

    // Calculate light versions (with 20% opacity)
    const localRgb = hexToRgb(teamColors.local);
    const rivalRgb = hexToRgb(teamColors.rival);
    if (localRgb) {
      root.style.setProperty('--color-local-light', `rgba(${localRgb.r}, ${localRgb.g}, ${localRgb.b}, 0.2)`);
    }
    if (rivalRgb) {
      root.style.setProperty('--color-rival-light', `rgba(${rivalRgb.r}, ${rivalRgb.g}, ${rivalRgb.b}, 0.2)`);
    }
  }, [teamColors]);

  const toggleTheme = () => setIsDark(!isDark);

  const setLocalTeamColor = (color) => {
    setTeamColors(prev => ({ ...prev, local: color }));
  };

  const setRivalTeamColor = (color) => {
    setTeamColors(prev => ({ ...prev, rival: color }));
  };

  const resetColors = () => {
    setTeamColors({
      local: '#2563eb',
      rival: '#dc2626',
    });
  };

  return (
    <ThemeContext.Provider value={{
      isDark,
      toggleTheme,
      teamColors,
      setLocalTeamColor,
      setRivalTeamColor,
      resetColors,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Helper function to convert hex to RGB
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}
