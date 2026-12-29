import { createContext, useContext, useEffect, useState } from 'react';

const KEY = 'raku-theme';
const ThemeContext = createContext(null);
export const useTheme = () => useContext(ThemeContext);

const read = () => { try { return localStorage.getItem(KEY) || 'auto'; } catch { return 'auto'; } };

export function ThemeProvider({ children }) {
  const [choice, setChoice] = useState(read);

  useEffect(() => {
    const device = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = choice === 'dark' || (choice === 'auto' && device.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      // Warna bilah status HP mengikuti langit di latar.
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#262a4e' : '#8096d6');
    };
    apply();
    try { localStorage.setItem(KEY, choice); } catch { /* tema tetap berlaku sampai halaman ditutup */ }
    device.addEventListener('change', apply);
    return () => device.removeEventListener('change', apply);
  }, [choice]);

  return <ThemeContext value={{ choice, setChoice }}>{children}</ThemeContext>;
}
