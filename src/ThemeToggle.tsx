import { useState } from 'react';

export function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'light');
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={`Switch to ${next} mode`}
      onClick={() => {
        document.documentElement.dataset.theme = next;
        try {
          localStorage.setItem('theme', next);
        } catch {
          /* storage unavailable: the choice lasts for this visit */
        }
        setTheme(next);
      }}
    >
      <span className="knob" aria-hidden="true" />
      <span className="theme-label">{theme === 'dark' ? 'Dark' : 'Light'}</span>
    </button>
  );
}
