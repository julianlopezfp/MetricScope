import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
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
  plugins: [{
    name: 'metricscope-license',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'LICENSE.txt', source: readFileSync('LICENSE', 'utf8') });
    },
  }],
  define: { __ENGINE_COMMIT__: JSON.stringify(command === 'build' ? revision() : null) },
}));
