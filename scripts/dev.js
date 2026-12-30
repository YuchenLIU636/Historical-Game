import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const viteCli = resolve(projectRoot, 'node_modules/vite/bin/vite.js');
const devServer = spawn(process.execPath, [viteCli, '--host', '127.0.0.1', '--port', '5173'], {
  cwd: projectRoot,
  stdio: 'inherit',
});

devServer.once('error', (error) => {
  console.error('Could not start the Vite development server:', error);
  process.exitCode = 1;
});

devServer.once('exit', (code) => {
  process.exitCode = code ?? 0;
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => devServer.kill(signal));
}
