import { useEffect, useRef, useState } from 'react';

/** Hero background. Three.js is loaded after first paint so it never blocks the page. */
export function Network() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const hasWebGL = (() => {
      try {
        const c = document.createElement('canvas');
        return !!(c.getContext('webgl2') || c.getContext('webgl'));
      } catch {
        return false;
      }
    })();
    if (!hasWebGL) return;

    import('./networkScene').then(({ mountNetwork }) => {
      if (cancelled || !ref.current) return;
      cleanup = mountNetwork(ref.current, { still });
      requestAnimationFrame(() => setReady(true));
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return <canvas ref={ref} className={`network${ready ? ' network-ready' : ''}`} aria-hidden="true" />;
}
