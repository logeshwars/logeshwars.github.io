import { marked } from 'marked';
import { useMemo } from 'react';
import { ThemeToggle } from './ThemeToggle';
import { profile } from './data';
import { formatDate, posts, readingMinutes } from './posts';

const base = import.meta.env.BASE_URL;

export function BlogPost({ slug }: { slug: string }) {
  const post = posts.find((p) => p.slug === slug);
  const html = useMemo(() => (post ? (marked.parse(post.body, { async: false }) as string) : ''), [post]);

  if (!post) {
    return (
      <main className="post-shell">
        <p>This post doesn’t exist. <a href={base}>Go to the portfolio</a></p>
      </main>
    );
  }

  return (
    <div className="post-page">
      <header className="post-bar">
        <a className="post-home" href={base}>
          <img src={`${base}logeshwar-192.webp`} width={32} height={32} alt="" />
          <span>{profile.name}</span>
        </a>
        <nav aria-label="Site">
          <a href={`${base}#writing`}>All writing</a>
          <a href={`${base}#work`}>Projects</a>
          <ThemeToggle />
        </nav>
      </header>

      <main className="post-shell">
        <article className="post">
          <header className="post-head">
            <p className="post-meta">
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <span>{readingMinutes(post.body)} min read</span>
            </p>
            <h1>{post.title}</h1>
            <p className="post-summary">{post.summary}</p>
            <ul className="post-tags">
              {post.tags.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </header>

          <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />

          <footer className="post-foot">
            <img src={`${base}logeshwar-192.webp`} srcSet={`${base}logeshwar-192.webp 1x, ${base}logeshwar-384.webp 2x`} width={56} height={56} alt={`Portrait of ${profile.name}`} />
            <div>
              <p className="post-author">Written by {profile.name}</p>
              <p>{profile.role} in {profile.location}. I build agentic AI systems and the guardrails around them.</p>
              <p className="post-links">
                {post.repo && <a href={post.repo} target="_blank" rel="noreferrer">DocuTrail on GitHub</a>}
                <a href={`mailto:${profile.email}`}>Email me</a>
                <a href={base}>See my portfolio</a>
              </p>
            </div>
          </footer>
        </article>
      </main>
    </div>
  );
}
