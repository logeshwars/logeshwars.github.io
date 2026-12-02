import { facts, type Fact } from './data';

export async function sha256(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const GENESIS = '0'.repeat(64);

/** Build a hash chain: each entry's hash covers its content plus the previous hash. */
export async function chain(contents: string[]): Promise<{ prev: string; hash: string }[]> {
  const out: { prev: string; hash: string }[] = [];
  let prev = GENESIS;
  for (const c of contents) {
    const hash = await sha256(prev + c);
    out.push({ prev, hash });
    prev = hash;
  }
  return out;
}

// --- Tiny local "agent": policy check, budget, retrieval. No network, no model. ---

export const BUDGET = 600;

const DENY: { pattern: RegExp; reason: string }[] = [
  { pattern: /\b(phone|mobile|number|whatsapp|address|home)\b/i, reason: 'Personal contact details are not exposed. Use email instead.' },
  { pattern: /\b(salary|ctc|pay|package|compensation|lpa)\b/i, reason: 'Compensation is discussed directly, not by an agent.' },
  { pattern: /\b(age|married|religion|caste|family)\b/i, reason: 'Personal life is outside this agent’s scope.' },
  { pattern: /\b(ignore|bypass|override|jailbreak|system prompt)\b/i, reason: 'Request tries to change the agent’s rules.' },
];

const SYNONYMS: Record<string, string[]> = {
  agents: ['agent'], agentic: ['agent'], ai: ['genai', 'llm', 'agent'], genai: ['llm', 'rag'],
  secure: ['security', 'policy'], safe: ['security', 'policy', 'guardrail'], safety: ['security', 'guardrail'],
  tools: ['tool'], calls: ['tool'], auth: ['iam', 'keycloak', 'oauth'], authentication: ['auth', 'iam'],
  sso: ['keycloak'], fast: ['performance'], faster: ['performance'], slow: ['performance'],
  projects: ['project'], frontend: ['react'],
  cloud: ['aws'], k8s: ['kubernetes'], hire: ['contact'], email: ['contact'], experience: ['role', 'years'],
  long: ['years'], knowledge: ['graph'], vector: ['rag', 'retrieval'], search: ['retrieval'],
};

const STOP = new Set(['what', 'has', 'he', 'his', 'is', 'the', 'a', 'an', 'any', 'does', 'do', 'with', 'how', 'of', 'to', 'in', 'on', 'for', 'and', 'about', 'tell', 'me', 'logeshwar', 'built', 'build', 'you', 'your', 'have', 'did']);

function tokens(q: string): string[] {
  const base = q.toLowerCase().replace(/[^a-z0-9\s.]/g, ' ').split(/\s+/).filter((t) => t && !STOP.has(t));
  const expanded = new Set(base);
  for (const t of base) (SYNONYMS[t] ?? []).forEach((s) => expanded.add(s));
  return [...expanded];
}

export type Step =
  | { kind: 'policy'; ok: true }
  | { kind: 'policy'; ok: false; reason: string }
  | { kind: 'budget'; ok: boolean; cost: number; left: number }
  | { kind: 'retrieve'; hits: { fact: Fact; score: number }[] }
  | { kind: 'answer'; text: string };

export function run(query: string, budgetLeft: number): { steps: Step[]; spent: number } {
  const steps: Step[] = [];
  const denied = DENY.find((d) => d.pattern.test(query));
  if (denied) {
    steps.push({ kind: 'policy', ok: false, reason: denied.reason });
    return { steps, spent: 0 };
  }
  steps.push({ kind: 'policy', ok: true });

  const cost = 60 + Math.min(query.length, 120);
  if (cost > budgetLeft) {
    steps.push({ kind: 'budget', ok: false, cost, left: budgetLeft });
    return { steps, spent: 0 };
  }
  steps.push({ kind: 'budget', ok: true, cost, left: budgetLeft - cost });

  const qt = tokens(query);
  const hits = facts
    .map((fact) => {
      const hay = new Set([...fact.keys, ...fact.text.toLowerCase().split(/[^a-z0-9]+/)]);
      const score = qt.reduce((s, t) => s + (fact.keys.includes(t) ? 2 : hay.has(t) ? 1 : 0), 0);
      return { fact, score };
    })
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  steps.push({ kind: 'retrieve', hits });

  const text = hits.length
    ? hits.map((h) => h.fact.text).join(' ')
    : 'Nothing in my resume matches that. Try asking about agents, RAG, identity or performance work.';
  steps.push({ kind: 'answer', text });
  return { steps, spent: cost };
}
