import { execFileSync } from 'node:child_process';
import { defineConfig } from 'vite';

function revision() {
  const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim();
  try {
    return git('status', '--porcelain') ? null : git('rev-parse', 'HEAD');
  } catch {
    return null;
  }
}

export default defineConfig(({ command }) => ({
  base: './',
  define: { __ENGINE_COMMIT__: JSON.stringify(command === 'build' ? revision() : null) },
}));
