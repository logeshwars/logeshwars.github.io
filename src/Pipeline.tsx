import { useEffect, useRef, useState } from 'react';
import { GENESIS, sha256 } from './agent';

const STAGES = [
  { name: 'Agent request', note: 'An agent wants to call a tool through MCP.' },
  { name: 'Identity', note: 'Token exchange binds the call to the user it acts for.' },
  { name: 'Policy', note: 'Rules decide if this user, agent and tool may run together.' },
  { name: 'Budget', note: 'Spend is reserved atomically before anything runs.' },
  { name: 'Tool call', note: 'The MCP tool runs with a scoped, short-lived token.' },
  { name: 'Receipt', note: 'A receipt is written that commits to the one before it.' },
];
const AT = STAGES.map((_, i) => i / (STAGES.length - 1));
const POLICY = AT[2];
const BUDGET = AT[3];

const TOOLS = ['search_docs', 'query_graph', 'create_ticket', 'read_crm', 'send_email', 'run_report'];
const AGENTS = ['support-agent', 'ops-agent', 'research-agent'];

type Token = {
  id: number;
  p: number;
  tool: string;
  agent: string;
  fate: 'allow' | 'policy' | 'budget';
  dead?: number; // seconds since denial
};
type Receipt = { n: number; tool: string; agent: string; hash: string; prev: string };
type Denial = { n: number; tool: string; why: string };

export function Pipeline() {
  const [, force] = useState(0);
  const tokens = useRef<Token[]>([]);
  const receipts = useRef<Receipt[]>([]);
  const denials = useRef<Denial[]>([]);
  const active = useRef<number[]>(STAGES.map(() => 0));
  const lastHash = useRef(GENESIS);
  const counter = useRef(0);
  const host = useRef<HTMLDivElement>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setStill(reduce);
    let seed = 3;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    const make = (p = 0): Token => {
      const r = rand();
      return {
        id: ++counter.current,
        p,
        tool: TOOLS[Math.floor(rand() * TOOLS.length)],
        agent: AGENTS[Math.floor(rand() * AGENTS.length)],
        fate: r < 0.2 ? 'policy' : r < 0.3 ? 'budget' : 'allow',
      };
    };

    const issue = async (t: Token) => {
      const prev = lastHash.current;
      const hash = await sha256(prev + t.agent + t.tool + t.id);
      lastHash.current = hash;
      receipts.current = [{ n: t.id, tool: t.tool, agent: t.agent, hash, prev }, ...receipts.current].slice(0, 4);
    };

    if (reduce) {
      // Static snapshot: tokens spread along the line, a few receipts already issued.
      tokens.current = [make(0.08), make(0.3), make(0.55), make(0.82)].map((t) => ({ ...t, fate: 'allow' }));
      (async () => {
        for (let i = 0; i < 3; i++) await issue(make());
        denials.current = [{ n: 2, tool: 'send_email', why: 'policy: tool not allowed for this agent' }];
        force((x) => x + 1);
      })();
      return;
    }

    // Start mid-flow so the diagram never looks empty.
    tokens.current = [0.88, 0.62, 0.36, 0.12].map((p) => ({ ...make(p), fate: 'allow' as const }));

    let raf = 0;
    let last = performance.now();
    let spawnIn = 0;
    let visible = false;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      spawnIn -= dt;
      if (spawnIn <= 0) {
        tokens.current.push(make());
        spawnIn = 0.9 + rand() * 0.6;
      }
      for (let i = 0; i < active.current.length; i++) active.current[i] = Math.max(0, active.current[i] - dt * 2.5);

      tokens.current = tokens.current.filter((t) => {
        if (t.dead !== undefined) {
          t.dead += dt;
          return t.dead < 1.1;
        }
        const before = t.p;
        t.p += dt * 0.16;
        AT.forEach((a, i) => {
          if (before < a && t.p >= a) active.current[i] = 1;
        });
        const stopAt = t.fate === 'policy' ? POLICY : t.fate === 'budget' ? BUDGET : 2;
        if (t.p >= stopAt) {
          t.p = stopAt;
          t.dead = 0;
          const why = t.fate === 'policy' ? 'policy: tool not allowed for this agent' : 'budget: limit reached for this user';
          denials.current = [{ n: t.id, tool: t.tool, why }, ...denials.current].slice(0, 2);
          return true;
        }
        if (t.p >= 1) {
          issue(t);
          return false;
        }
        return true;
      });
      force((x) => (x + 1) % 1e6);
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (raf || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      visible ? start() : stop();
    });
    if (host.current) io.observe(host.current);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);
    return () => {
      stop();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <div className="pipeline" ref={host}>
      <div className="pipe-track">
        <div className="pipe-line" />
        {STAGES.map((s, i) => (
          <div
            key={s.name}
            className={`pipe-stage${i === 2 || i === 3 ? ' pipe-gate' : ''}`}
            style={{ '--at': AT[i], '--glow': active.current[i] } as React.CSSProperties}
          >
            <span className="pipe-node" />
            <span className="pipe-name">{s.name}</span>
          </div>
        ))}
        {tokens.current.map((t) => (
          <span
            key={t.id}
            className={`pipe-token${t.dead !== undefined ? ' denied' : ''}${t.p > 0.999 || (still && t.fate === 'allow' && t.p > 0.8) ? ' allowed' : ''}`}
            style={{ '--p': t.p, '--fade': t.dead ?? 0 } as React.CSSProperties}
          />
        ))}
      </div>

      <dl className="pipe-notes">
        {STAGES.map((s) => (
          <div key={s.name}>
            <dt>{s.name}</dt>
            <dd>{s.note}</dd>
          </div>
        ))}
      </dl>

      <div className="pipe-logs">
        <div className="pipe-log">
          <p className="pipe-log-title">Receipt chain</p>
          <ol className="mono">
            {receipts.current.map((r) => (
              <li key={r.n} className="pipe-receipt">
                <span className="ok-dot" /> #{String(r.n).padStart(4, '0')} {r.agent} → {r.tool}
                <span className="pipe-hash">
                  {r.hash.slice(0, 10)} ← {r.prev.slice(0, 10)}
                </span>
              </li>
            ))}
            {receipts.current.length === 0 && <li className="pipe-empty">Waiting for the first allowed call</li>}
          </ol>
        </div>
        <div className="pipe-log">
          <p className="pipe-log-title">Denied</p>
          <ol className="mono">
            {denials.current.map((d) => (
              <li key={d.n} className="pipe-denial">
                <span className="deny-dot" /> #{String(d.n).padStart(4, '0')} {d.tool}
                <span className="pipe-hash">{d.why}</span>
              </li>
            ))}
            {denials.current.length === 0 && <li className="pipe-empty">Nothing denied yet</li>}
          </ol>
        </div>
      </div>
    </div>
  );
}
