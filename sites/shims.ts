// Minimal shims so the gateway adapter code can run inside a Cloudflare Worker.
// `process.env` is populated per request from the Worker env bindings.

export const processEnv: Record<string, string> = {};

export const process = { env: processEnv };

export function applyEnv(env: unknown): void {
  if (!env || typeof env !== 'object') return;
  for (const [k, v] of Object.entries(env as Record<string, unknown>)) {
    if (typeof v === 'string') processEnv[k] = v;
  }
}

// Stand-ins for the Node modules the adapters import but never use on this path.
export const fs = {
  existsSync: () => false,
  readFileSync: () => {
    throw new Error('fs unavailable in this runtime');
  },
  readdirSync: () => [] as string[],
};
export default fs;

export const path = {
  join: (...parts: string[]) => parts.filter(Boolean).join('/'),
  dirname: (p: string) => p.replace(/\/[^/]*$/, '') || '.',
  resolve: (p: string) => p,
  basename: (p: string) => p.replace(/^.*\//, ''),
};

export const sep = '/';

export const createRequire = () => () => ({});

export const fileURLToPath = (u: string) => u;
