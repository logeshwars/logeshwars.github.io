import { useEffect, useRef, useState } from 'react';

const SKILLS = ['MCP', 'RAG', 'Keycloak', 'LangChain', 'Neo4j', 'AWS Bedrock', 'Kubernetes', 'OAuth 2.0', 'LlamaIndex', 'Python', 'React', 'Next.js'];

/** Hero globe. Three.js loads after first paint so it never blocks the page. */
export function Network() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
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
      if (cancelled || !canvasRef.current || !labelsRef.current) return;
      cleanup = mountNetwork(canvasRef.current, labelsRef.current, { still, labels: SKILLS });
      requestAnimationFrame(() => setReady(true));
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <div className={`network${ready ? ' network-ready' : ''}`} aria-hidden="true">
      <canvas ref={canvasRef} />
      <div ref={labelsRef} className="globe-labels" />
    </div>
  );
}
