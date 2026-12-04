import { useEffect, useState } from 'react';
import { chain } from './agent';
import { Console } from './Console';
import { Network } from './Network';
import { Pipeline } from './Pipeline';
import { ThemeToggle } from './ThemeToggle';
import { formatDate, posts, readingMinutes } from './posts';
import { award, experience, profile, stack, work, type Work } from './data';

const SECTIONS = [
  { id: 'intro', label: 'Introduction' },
  { id: 'work', label: 'Selected work' },
  { id: 'how', label: 'How I make agents safe' },
  { id: 'ask', label: 'Ask about my work' },
  { id: 'writing', label: 'Writing' },
  { id: 'experience', label: 'Experience' },
  { id: 'stack', label: 'Tools' },
];

export default function App() {
  const [active, setActive] = useState('intro');

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <div className="shell">
      <a className="skip" href="#main">Skip to content</a>

      <aside className="rail">
        <div className="rail-top">
          <div className="rail-id">
            <img
              className="avatar"
              src={`${import.meta.env.BASE_URL}logeshwar-192.webp`}
              srcSet={`${import.meta.env.BASE_URL}logeshwar-192.webp 1x, ${import.meta.env.BASE_URL}logeshwar-384.webp 2x`}
              width={88}
              height={88}
              alt={`Portrait of ${profile.name}`}
              decoding="async"
            />
            <div>
              <a href="#intro" className="brand">{profile.name}</a>
              <p className="rail-role">{profile.role}</p>
            </div>
          </div>
          <p className="rail-bio">
            I design and ship agentic AI systems at Grootan Technologies, from retrieval pipelines to the identity and
            policy layer around agents.
          </p>
        </div>

        <nav className="rail-nav" aria-label="Sections">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className={active === s.id ? 'is-active' : undefined} aria-current={active === s.id ? 'true' : undefined}>
              {s.label}
            </a>
          ))}
        </nav>

        <div className="rail-bottom">
          <a className="btn btn-primary" href={`mailto:${profile.email}`}>Email me</a>
          <div className="rail-links">
            <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={profile.leetcode} target="_blank" rel="noreferrer">LeetCode</a>
          </div>
          <div className="rail-meta">
            <p className="rail-place">{profile.location}</p>
            <ThemeToggle />
          </div>
        </div>
      </aside>

      <main id="main" className="main">
        <section id="intro" className="intro">
          <h1>{profile.headline}</h1>
          <p className="intro-text">{profile.intro}</p>
          <figure className="specimen">
            <Network />
            <figcaption>
              <span>The tools I work with, connected the way agents use them. Drag to turn it.</span>
              <span className="legend">
                <span><i className="dot dot-call" /> tool call</span>
                <span><i className="dot dot-ok" /> approved</span>
              </span>
            </figcaption>
          </figure>
        </section>

        <section id="work" className="block">
          <header className="block-head">
            <h2>Selected work</h2>
            <p>
              Open a project to read what it solved and how. Each one carries a SHA-256 hash of its content and of the
              project before it, the same receipt chain I build for agent tool calls.
            </p>
          </header>
          <WorkIndex />
        </section>

        <section id="how" className="block panel-dark">
          <header className="block-head">
            <h2>How I make agents safe</h2>
            <p>
              A live simulation of the gateway I built for MCP tool calls. Requests pass identity, policy and budget
              checks before a tool runs. Allowed calls leave a receipt linked to the one before it.
            </p>
          </header>
          <Pipeline />
        </section>

        <section id="ask" className="block ask">
          <header className="block-head">
            <h2>Ask about my work</h2>
            <p>
              A small agent that answers only from my resume, under the same rules as the gateway: personal questions are
              denied, every answer spends budget, and each run prints a receipt. Nothing leaves your browser.
            </p>
          </header>
          <Console />
        </section>

        <section id="writing" className="block">
          <header className="block-head">
            <h2>Writing</h2>
            <p>Notes on what I build and the decisions behind it.</p>
          </header>
          <ul className="writing">
            {posts.map((p) => (
              <li key={p.slug}>
                <a className="writing-item" href={`${import.meta.env.BASE_URL}blog/${p.slug}/`}>
                  <span className="writing-meta">
                    <time dateTime={p.date}>{formatDate(p.date)}</time>
                    <span>{readingMinutes(p.body)} min read</span>
                  </span>
                  <span className="writing-title">{p.title}</span>
                  <span className="writing-summary">{p.summary}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="experience" className="block">
          <header className="block-head">
            <h2>Experience</h2>
          </header>
          <ol className="timeline">
            {experience.map((r) => (
              <li key={r.title + r.period} className="role">
                <p className="role-when">{r.period}</p>
                <div>
                  <h3>{r.title}</h3>
                  <p className="role-org">{r.org}</p>
                  <ul>
                    {r.points.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
          <aside className="award">
            <p className="award-title">{award.title}</p>
            <p>{award.note}</p>
          </aside>
        </section>

        <section id="stack" className="block">
          <header className="block-head">
            <h2>Tools</h2>
          </header>
          <div className="tools">
            {stack.map((g) => (
              <div key={g.group} className="tool-group">
                <h3>{g.group}</h3>
                <ul>
                  {g.items.map((i) => <li key={i}>{i}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <footer className="closing">
          <p className="closing-line">Building something with agents? I’d like to hear about it.</p>
          <a className="closing-mail" href={`mailto:${profile.email}`}>{profile.email}</a>
          <p className="closing-meta">© {new Date().getFullYear()} {profile.name}. Built with React, TypeScript and Three.js.</p>
        </footer>
      </main>
    </div>
  );
}

function WorkIndex() {
  const [open, setOpen] = useState<string | null>(work[0].id);
  const [hashes, setHashes] = useState<{ prev: string; hash: string }[]>([]);
  useEffect(() => {
    chain(work.map((w) => JSON.stringify(w))).then(setHashes);
  }, []);

  return (
    <ul className="index">
      {work.map((w, i) => (
        <WorkRow key={w.id} w={w} h={hashes[i]} open={open === w.id} onToggle={() => setOpen(open === w.id ? null : w.id)} />
      ))}
    </ul>
  );
}

function WorkRow({ w, h, open, onToggle }: { w: Work; h?: { prev: string; hash: string }; open: boolean; onToggle: () => void }) {
  const panelId = `work-${w.id}`;
  return (
    <li className={`row${open ? ' is-open' : ''}`}>
      <button className="row-head" onClick={onToggle} aria-expanded={open} aria-controls={panelId}>
        <span className="row-title">{w.title}</span>
        <span className="row-kind">{w.kind}</span>
        <span className="row-where">{w.period}</span>
        <span className="row-icon" aria-hidden="true" />
      </button>
      <div id={panelId} className="row-body" hidden={!open}>
        <div className="row-grid">
          <div>
            <p className="row-problem">{w.problem}</p>
            {w.outcome && <p className="row-outcome">{w.outcome}</p>}
          </div>
          <div>
            <ul className="row-built">
              {w.built.map((b) => <li key={b}>{b}</li>)}
            </ul>
            <p className="row-stack">{w.stack.join(', ')}</p>
            <p className="row-links">
              {w.post && <a className="row-link" href={`${import.meta.env.BASE_URL}blog/${w.post}/`}>Read the write-up</a>}
              {w.link && <a className="row-link" href={w.link.href} target="_blank" rel="noreferrer">{w.link.label}</a>}
            </p>
          </div>
        </div>
        <p className="row-receipt mono">
          <span>hash {h ? h.hash.slice(0, 16) : '…'}</span>
          <span>prev {h ? h.prev.slice(0, 16) : '…'}</span>
        </p>
      </div>
    </li>
  );
}

