import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const STORAGE_KEY = 'foodexpress_theme';

function getSystemPrefersDark() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

function getEffectiveIsDark() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'dark') return true;
  if (saved === 'light') return false;
  return getSystemPrefersDark();
}

function applyTheme(storedValue) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.content =
      storedValue === 'light' || storedValue === 'dark'
        ? storedValue
        : 'light dark';
  }
  const useDark =
    storedValue === 'dark' || (!storedValue && getSystemPrefersDark());
  document.documentElement.classList.toggle('dark', useDark);
  return useDark;
}

const THEME_EVENT = 'foodexpress:theme-change';

function ThemeToggle({ className = '' }) {
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains('dark'),
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    function handleSystemChange() {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        setIsDark(applyTheme(null));
      }
    }

    function handleStorageChange(event) {
      if (event.key === STORAGE_KEY) {
        setIsDark(applyTheme(event.newValue));
      }
    }

    function handleThemeEvent(event) {
      setIsDark(Boolean(event.detail));
    }

    mediaQuery.addEventListener('change', handleSystemChange);
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener(THEME_EVENT, handleThemeEvent);
    return () => {
      mediaQuery.removeEventListener('change', handleSystemChange);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener(THEME_EVENT, handleThemeEvent);
    };
  }, []);

  function handleToggle() {
    const currentlyDark = getEffectiveIsDark();
    const targetDark = !currentlyDark;
    const systemDark = getSystemPrefersDark();

    let nextIsDark;
    if (targetDark === systemDark) {
      localStorage.removeItem(STORAGE_KEY);
      nextIsDark = applyTheme(null);
    } else {
      const nextValue = targetDark ? 'dark' : 'light';
      localStorage.setItem(STORAGE_KEY, nextValue);
      nextIsDark = applyTheme(nextValue);
    }
    setIsDark(nextIsDark);
    window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: nextIsDark }));
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700 ${className}`}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

export default ThemeToggle;
