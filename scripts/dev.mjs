import { spawn } from 'node:child_process';

const processes = [];

function start(name, cmd, args) {
  const child = spawn(cmd, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: process.env,
  });
  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });
  processes.push(child);
  return child;
}

start('backend', 'node', ['backend/server.mjs']);
start('frontend', 'npx', ['vite', '--port', '5173']);

function shutdown() {
  for (const child of processes) {
    if (!child.killed) child.kill();
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
