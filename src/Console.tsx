import { useEffect, useRef, useState } from 'react';
import { BUDGET, GENESIS, run, sha256, type Step } from './agent';
import { suggestions } from './data';

type Run = { id: number; query: string; steps: Step[]; shown: number; hash: string; prev: string };

const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Console() {
  const [input, setInput] = useState('');
  const [budget, setBudget] = useState(BUDGET);
  const [current, setCurrent] = useState<Run | null>(null);
  const [count, setCount] = useState(0);
  const lastHash = useRef(GENESIS);

  async function ask(query: string) {
    const q = query.trim();
    if (!q) return;
    const { steps, spent } = run(q, budget);
    setBudget((b) => b - spent);
    const prev = lastHash.current;
    const hash = await sha256(prev + q + JSON.stringify(steps));
    lastHash.current = hash;
    const id = count + 1;
    setCount(id);
    setInput('');
    setCurrent({ id, query: q, steps, shown: reduceMotion() ? steps.length : 0, hash, prev });
  }

  // Reveal trace steps one by one.
  useEffect(() => {
    if (!current || current.shown >= current.steps.length) return;
    const t = setTimeout(() => setCurrent((c) => (c ? { ...c, shown: c.shown + 1 } : c)), 420);
    return () => clearTimeout(t);
  }, [current]);

  // Run one example the first time the console scrolls into view.
  const host = useRef<HTMLElement>(null);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      t = setTimeout(() => ask(suggestions[0]), 400);
    }, { threshold: 0.4 });
    if (host.current) io.observe(host.current);
    return () => {
      io.disconnect();
      if (t) clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const done = current && current.shown >= current.steps.length;
  const pct = Math.max(0, (budget / BUDGET) * 100);

  return (
    <section className="console" aria-label="Ask about Logeshwar" ref={host}>
      <header className="console-head">
        <div>
          <p className="console-title">resume-agent</p>
          <p className="console-sub">Answers only from my resume</p>
        </div>
        <div className="meter" title={`${budget} of ${BUDGET} tokens left`}>
          <span className="meter-label">Budget {budget}/{BUDGET}</span>
          <span className="meter-track"><span className="meter-fill" style={{ width: `${pct}%` }} /></span>
        </div>
      </header>

      <form
        className="console-form"
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
      >
        <label htmlFor="ask-input" className="sr-only">Your question</label>
        <input
          id="ask-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. What has he done with Keycloak?"
          autoComplete="off"
          maxLength={160}
        />
        <button type="submit" disabled={!input.trim()}>Ask</button>
      </form>

      <div className="chips">
        {suggestions.map((s) => (
          <button key={s} type="button" className="chip" onClick={() => ask(s)}>
            {s}
          </button>
        ))}
        {budget < BUDGET && (
          <button type="button" className="chip chip-quiet" onClick={() => setBudget(BUDGET)}>
            Reset budget
          </button>
        )}
      </div>

      <div className="trace" aria-live="polite">
        {current && (
          <>
            <p className="trace-q">
              <span className="mono">run #{current.id}</span> {current.query}
            </p>
            <ol className="steps">
              {current.steps.slice(0, current.shown).map((s, i) => (
                <StepRow key={i} step={s} />
              ))}
            </ol>
            {done && (
              <p className="receipt-line mono">
                receipt {current.hash.slice(0, 12)}  prev {current.prev.slice(0, 12)}
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function StepRow({ step }: { step: Step }) {
  switch (step.kind) {
    case 'policy':
      return step.ok ? (
        <li className="step ok"><span className="mono">policy.check</span> allowed</li>
      ) : (
        <li className="step deny"><span className="mono">policy.check</span> denied. {step.reason}</li>
      );
    case 'budget':
      return step.ok ? (
        <li className="step ok"><span className="mono">budget.reserve</span> {step.cost} tokens, {step.left} left</li>
      ) : (
        <li className="step deny"><span className="mono">budget.reserve</span> needs {step.cost}, only {step.left} left. Reset the budget to continue.</li>
      );
    case 'retrieve':
      return (
        <li className="step">
          <span className="mono">resume.retrieve</span>{' '}
          {step.hits.length ? `${step.hits.length} matches: ${step.hits.map((h) => h.fact.source).join(', ')}` : 'no matches'}
        </li>
      );
    case 'answer':
      return <li className="step answer">{step.text}</li>;
  }
}
