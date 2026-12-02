import { useEffect, useState } from 'react';
import { chain } from './agent';
import { Console } from './Console';
import { Network } from './Network';
import { Pipeline } from './Pipeline';
import { award, experience, profile, stack, work, type Work } from './data';

export default function App() {
  const [hashes, setHashes] = useState<{ prev: string; hash: string }[]>([]);

  useEffect(() => {
    chain(work.map((w) => JSON.stringify(w))).then(setHashes);
  }, []);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav">
        <a href="#top" className="brand">{profile.name}</a>
        <nav aria-label="Sections">
          <a href="#how">How I work</a>
          <a href="#work">Projects</a>
          <a href="#ask">Ask</a>
          <a href="#experience">Experience</a>
          <a href="#contact" className="nav-cta">Get in touch</a>
        </nav>
      </header>

      <main id="main">
        <section className="hero-wrap" id="top">
          <Network />
          <div className="hero">
          <div className="hero-copy">
            <p className="hero-role">{profile.role}, {profile.location}</p>
            <h1>{profile.headline}</h1>
            <p className="hero-intro">{profile.intro}</p>
            <div className="hero-actions">
              <a className="btn btn-primary" href={`mailto:${profile.email}`}>Email me</a>
              <a className="btn" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
              <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            </div>
          </div>
          </div>
          <p className="drag-hint">Drag the globe to spin it</p>
        </section>

        <section className="section" id="how">
          <div className="section-head">
            <h2>How I make agents safe</h2>
            <p>
              A simulation of the gateway I built for MCP tool calls. Every request passes identity, policy and
              budget checks before a tool runs, and every allowed call leaves a receipt chained to the last one.
            </p>
          </div>
          <Pipeline />
        </section>

        <section className="section" id="work">
          <div className="section-head">
            <h2>Selected work</h2>
            <p>
              Each slip below carries a SHA-256 hash of its content and the hash of the slip before it, the same
              receipt chain I build for agent tool calls. Change one word and every hash after it changes.
            </p>
          </div>
          <div className="slips">
            {work.map((w, i) => (
              <Slip key={w.id} w={w} index={i} h={hashes[i]} />
            ))}
          </div>
        </section>

        <section className="section ask" id="ask">
          <div className="ask-copy">
            <h2>Ask about my work</h2>
            <p>
              A small agent that answers from my resume. It follows the same rules as the gateway above: personal
              questions are denied by policy, every answer spends from a budget, and each run prints a receipt.
            </p>
            <p className="ask-note">No model and no data leave your browser.</p>
          </div>
          <Console />
        </section>

        <section className="section" id="experience">
          <div className="section-head">
            <h2>Experience</h2>
          </div>
          <ol className="timeline">
            {experience.map((r) => (
              <li key={r.title + r.period} className="role">
                <div className="role-when">{r.period}</div>
                <div className="role-body">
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

        <section className="section" id="stack">
          <div className="section-head">
            <h2>What I work with</h2>
          </div>
          <dl className="stack">
            {stack.map((g) => (
              <div key={g.group} className="stack-row">
                <dt>{g.group}</dt>
                <dd>{g.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="contact" id="contact">
          <h2>Building something with agents? Let’s talk.</h2>
          <a className="contact-mail" href={`mailto:${profile.email}`}>{profile.email}</a>
          <div className="contact-links">
            <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={profile.leetcode} target="_blank" rel="noreferrer">LeetCode</a>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>© {new Date().getFullYear()} {profile.name}. Built with React and TypeScript.</p>
      </footer>
    </>
  );
}

function Slip({ w, index, h }: { w: Work; index: number; h?: { prev: string; hash: string } }) {
  return (
    <article className={`slip${w.featured ? ' slip-featured' : ''}`}>
      <div className="slip-top mono">
        <span>Receipt {String(index + 1).padStart(3, '0')}</span>
        <span>{w.period}</span>
      </div>
      <p className="slip-kind">{w.kind}</p>
      <h3>{w.title}</h3>
      <p className="slip-problem">{w.problem}</p>
      <ul className="slip-built">
        {w.built.map((b) => <li key={b}>{b}</li>)}
      </ul>
      {w.outcome && <p className="slip-outcome">{w.outcome}</p>}
      <p className="slip-stack">{w.stack.join(', ')}</p>
      {w.link && (
        <a className="slip-link" href={w.link.href} target="_blank" rel="noreferrer">{w.link.label}</a>
      )}
      <div className="slip-foot mono" aria-label="Content hash">
        <span>prev {h ? h.prev.slice(0, 10) : '··········'}</span>
        <span>hash {h ? h.hash.slice(0, 10) : '··········'}</span>
      </div>
    </article>
  );
}
