// All content comes from Logeshwar's resume. Edit here to update the site.

export const profile = {
  name: 'Logeshwar S',
  role: 'GenAI full-stack engineer',
  location: 'Chennai, India',
  email: 'logeshwars15@gmail.com',
  github: 'https://github.com/logeshwars',
  linkedin: 'https://linkedin.com/in/logeshwars',
  leetcode: 'https://leetcode.com/u/logeshwars/',
  headline: 'I build the guardrails that let AI agents act in production.',
  intro:
    'Full-stack engineer at Grootan Technologies. I design agentic infrastructure end to end: retrieval pipelines, knowledge graphs, and the policy, identity and budget layer that decides what an agent is allowed to do.',
};

export type Work = {
  id: string;
  title: string;
  kind: string;
  period: string;
  problem: string;
  built: string[];
  outcome?: string;
  stack: string[];
  link?: { label: string; href: string };
  post?: string; // slug of a blog post about this project
  featured?: boolean;
};

export const work: Work[] = [
  {
    id: 'gateway',
    title: 'Policy and budget gateway for MCP tool calls',
    kind: 'Agent infrastructure',
    period: 'At Grootan',
    problem:
      'Agents calling tools through MCP need the same controls as people: who is acting, what they may do, how much they may spend, and a record that can be trusted later.',
    built: [
      'Delegated identity through OAuth token exchange, so every tool call carries the user it acts for',
      'Atomic budget enforcement that reserves spend before a call runs and cannot be raced past',
      'Hash-chained audit receipts, where each receipt commits to the one before it',
    ],
    outcome: 'Governed agent deployments that security teams can review and audit.',
    stack: ['MCP', 'OAuth 2.0 token exchange', 'Keycloak', 'Python'],
    featured: true,
  },
  {
    id: 'rag',
    title: 'Enterprise RAG platform',
    kind: 'Retrieval and LLM pipelines',
    period: 'At Grootan',
    problem:
      'Teams needed answers grounded in their own documents, behind one sign-in, with access rules that hold across every tool.',
    built: [
      'Flowise LLM pipelines and document ingestion into a vector store',
      'OpenWebUI as the knowledge interface, with a Next.js admin console',
      'Keycloak SSO hub with role-based access across all services, plus Superset analytics',
    ],
    stack: ['Flowise', 'OpenWebUI', 'Next.js', 'Keycloak', 'Kubernetes'],
  },
  {
    id: 'graph',
    title: 'Graph knowledge base for agents',
    kind: 'Knowledge graphs',
    period: 'At Grootan',
    problem:
      'Vector search finds similar text but loses who relates to what. Agent workflows needed entities and relationships they could query.',
    built: [
      'Graph-based knowledge infrastructure on Cognee, NebulaGraph and Neo4j',
      'Structured entity and relationship retrieval feeding downstream LLM and agent workflows',
    ],
    stack: ['Cognee', 'NebulaGraph', 'Neo4j', 'Python'],
  },
  {
    id: 'docutrail',
    title: 'DocuTrail',
    kind: 'Open source agent',
    period: 'Side project',
    problem:
      'Product docs go stale because writing step-by-step guides by hand is slow.',
    built: [
      'An agent that crawls web app flows with Playwright and finds user-facing steps through LLM analysis',
      'Generates ready-to-publish Docusaurus MDX guides',
      'Interactive CLI and REST API review loop for corrections, with revision history',
    ],
    stack: ['Python', 'Playwright', 'FastAPI', 'LiteLLM', 'Crawl4AI', 'Pydantic'],
    link: { label: 'View on GitHub', href: 'https://github.com/logeshwars/docutrail' },
    post: 'docutrail',
  },
  {
    id: 'tasksync',
    title: 'TaskSync',
    kind: 'Real-time full stack',
    period: 'Side project',
    problem: 'Teams editing the same board need to see each other’s changes instantly.',
    built: [
      'Workspaces, boards, lists, tasks and comments with drag-and-drop Kanban',
      'Live task updates and shared board activity over Socket.IO, backed by Redis',
    ],
    stack: ['NestJS', 'React', 'TypeScript', 'MongoDB', 'Redux', 'Socket.IO', 'Redis'],
    link: { label: 'View on GitHub', href: 'https://github.com/logeshwars/TaskSync' },
  },
];

export type Role = {
  title: string;
  org: string;
  period: string;
  points: string[];
};

export const experience: Role[] = [
  {
    title: 'Software Engineer, Level 2',
    org: 'Grootan Technologies',
    period: 'June 2023 – present',
    points: [
      'Lead a team of four across two products: sprint planning, technical design, code reviews and mentoring',
      'Cut average API response time from 3.1s to 1.4s by tracing production bottlenecks through logs',
      'Cut initial page load by about 40% with code splitting, lazy loading and bundle trimming',
      'Evaluated AWS Bedrock and Bedrock AgentCore for agent workloads against Kubernetes with ArgoCD and ECS on Fargate',
      'Built JavaScript SDKs for authentication and verification services, and a React branding builder with live preview',
    ],
  },
  {
    title: 'Junior Software Engineer (intern)',
    org: 'Grootan Technologies',
    period: 'July 2022 – May 2023',
    points: [
      'Built core modules of an enterprise IAM product in Java, Quarkus and Keycloak, implementing OAuth 2.0 and OIDC',
    ],
  },
  {
    title: 'Master of Computer Applications',
    org: 'Kongu Engineering College, Erode',
    period: '2021 – 2023',
    points: ['CGPA 7.61 / 10'],
  },
];

export const stack: { group: string; items: string[] }[] = [
  {
    group: 'GenAI and agents',
    items: ['LangChain', 'LlamaIndex', 'Transformers', 'MCP', 'Flowise', 'LiteLLM', 'Cognee', 'AWS Bedrock', 'Bedrock AgentCore'],
  },
  { group: 'Backend', items: ['Python', 'FastAPI', 'Node.js', 'NestJS', 'Java', 'Quarkus', 'Spring Boot'] },
  { group: 'Frontend', items: ['React', 'Next.js', 'TypeScript', 'Redux', 'Jest', 'Vitest'] },
  { group: 'Identity', items: ['Keycloak', 'OAuth 2.0', 'OIDC', 'SAML', 'Token exchange'] },
  { group: 'Data', items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Neo4j', 'NebulaGraph'] },
  { group: 'Cloud and delivery', items: ['AWS', 'Docker', 'Kubernetes', 'ArgoCD', 'CI/CD', 'GitHub Actions'] },
];

export const award = {
  title: 'Groot of the Quarter',
  note: 'Recognised at Grootan for faster feature delivery and client satisfaction across product lines.',
};

// Facts the in-browser console retrieves from. Each one is a sentence from the resume.
export type Fact = { id: string; text: string; source: string; keys: string[] };

export const facts: Fact[] = [
  { id: 'f1', source: 'Policy gateway', text: 'Architected a policy and budget gateway for MCP tool calling, with delegated identity via token exchange, atomic budget enforcement and hash-chained audit receipts.', keys: ['agent', 'agentic', 'mcp', 'tool', 'policy', 'budget', 'audit', 'governance', 'security', 'identity', 'token', 'guardrail'] },
  { id: 'f2', source: 'Enterprise RAG', text: 'Designed and deployed an enterprise RAG platform: Flowise LLM pipelines, document ingestion into a vector store, OpenWebUI and a Next.js admin console, all behind Keycloak SSO with RBAC.', keys: ['rag', 'retrieval', 'llm', 'vector', 'flowise', 'openwebui', 'nextjs', 'document', 'genai', 'pipeline'] },
  { id: 'f3', source: 'Graph knowledge base', text: 'Built graph knowledge base infrastructure with Cognee, NebulaGraph and Neo4j so agent workflows can retrieve entities and relationships, not just similar text.', keys: ['graph', 'knowledge', 'neo4j', 'nebulagraph', 'cognee', 'agent', 'agentic', 'retrieval'] },
  { id: 'f4', source: 'Bedrock evaluation', text: 'Evaluated AWS Bedrock and Bedrock AgentCore as a home for agent workloads, comparing them with Kubernetes and ArgoCD, and ECS on Fargate.', keys: ['aws', 'bedrock', 'agentcore', 'cloud', 'kubernetes', 'argocd', 'ecs', 'fargate', 'deploy', 'devops'] },
  { id: 'f5', source: 'DocuTrail', text: 'Built DocuTrail, an agent that crawls web app flows with Playwright, detects user steps with an LLM, and writes Docusaurus MDX guides. He wrote about it on the blog at /blog/docutrail.', keys: ['docutrail', 'project', 'playwright', 'fastapi', 'litellm', 'python', 'agent', 'open', 'source', 'side'] },
  { id: 'f6', source: 'TaskSync', text: 'Built TaskSync, a real-time Kanban collaboration app on NestJS, React, MongoDB, Socket.IO and Redis.', keys: ['tasksync', 'project', 'react', 'nestjs', 'realtime', 'socket', 'redis', 'mongodb', 'fullstack', 'side', 'frontend'] },
  { id: 'f7', source: 'Performance', text: 'Cut average API response time from 3.1s to 1.4s, a 55% improvement, and initial page load by about 40%.', keys: ['performance', 'latency', 'speed', 'optimize', 'api', 'impact', 'results', 'frontend'] },
  { id: 'f8', source: 'Leadership', text: 'Leads a team of four across two products, owning sprint planning, technical design decisions, code reviews and mentoring.', keys: ['lead', 'leadership', 'team', 'mentor', 'manage', 'senior'] },
  { id: 'f9', source: 'IAM', text: 'Started on an enterprise IAM product, building modules in Java, Quarkus and Keycloak for OAuth 2.0 and OIDC.', keys: ['iam', 'auth', 'keycloak', 'oauth', 'oidc', 'sso', 'java', 'quarkus', 'identity', 'security'] },
  { id: 'f10', source: 'Current role', text: 'Software Engineer Level 2 at Grootan Technologies in Chennai since June 2023, after a ten-month internship there.', keys: ['role', 'job', 'work', 'company', 'grootan', 'experience', 'years', 'where', 'current'] },
  { id: 'f11', source: 'Stack', text: 'Works across Python, TypeScript, Node.js and Java, with LangChain, LlamaIndex, MCP, React, Next.js, Docker, Kubernetes and AWS.', keys: ['stack', 'skills', 'languages', 'python', 'typescript', 'langchain', 'llamaindex', 'react', 'tech', 'tools'] },
  { id: 'f12', source: 'Education', text: 'Master of Computer Applications from Kongu Engineering College, Erode (2021–2023).', keys: ['education', 'degree', 'college', 'mca', 'study'] },
  { id: 'f13', source: 'Award', text: 'Received the Groot of the Quarter award for faster feature delivery and client satisfaction.', keys: ['award', 'recognition', 'achievement'] },
  { id: 'f14', source: 'Contact', text: 'Open to conversations. Email logeshwars15@gmail.com or find him on LinkedIn at linkedin.com/in/logeshwars.', keys: ['contact', 'email', 'hire', 'reach', 'available', 'linkedin'] },
];

export const suggestions = [
  'What has he built with agents?',
  'How does he secure tool calls?',
  'Any RAG experience?',
  'What is his phone number?',
];
