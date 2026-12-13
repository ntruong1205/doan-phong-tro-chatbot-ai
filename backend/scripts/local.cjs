// Run from the project root in a Windows or Laragon terminal.
const { spawn, execFileSync } = require('node:child_process');
const { existsSync } = require('node:fs');
const { join, resolve } = require('node:path');
const net = require('node:net');
const root = process.env.ROOMIE_HOME;
const backend = resolve(__dirname, '..');
const frontend = resolve(backend, '../frontend');
const children = [];
function listening(port) {
  return new Promise(resolve => {
    const socket = net.connect(port, '127.0.0.1');
    socket.once('connect', () => { socket.end(); resolve(true); });
    socket.once('error', () => resolve(false));
  });
}
function start(cwd, args) {
  const child = spawn(process.execPath, args, { cwd, stdio: 'inherit', windowsHide: true });
  children.push(child);
  child.on('exit', code => {
    if (code) {
      process.exitCode = code;
      for (const other of children) if (other !== child) other.kill();
    }
  });
}
async function main() {
  if (process.versions.node.split('.')[0] !== '24') throw new Error('Roomie requires Node.js 24.');
  const config = require('dotenv').config({ path: join(backend, '.env'), quiet: true }).parsed;
  if (!config?.DATABASE_URL) throw new Error('Missing backend/.env');
  const url = new URL(config.DATABASE_URL);
  if (root && url.hostname === '127.0.0.1' && url.port === '55432' && !(await listening(55432))) {
    const ctl = join(root, 'native/bin/pg_ctl.exe');
    if (!existsSync(ctl)) throw new Error('Start PostgreSQL before launching Roomie.');
    execFileSync(ctl, ['-D', join(root, 'data'), '-l', join(root, 'server.log'),
      '-o', '-h 127.0.0.1 -p 55432', 'start'], { stdio: 'inherit', windowsHide: true });
  }
  const port = Number(config.PORT || 3000);
  if (!(await listening(port))) {
    execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.build.json'],
      { cwd: backend, stdio: 'inherit', windowsHide: true });
    start(backend, ['dist/main.js']);
  } else console.log('API port already in use. Skipping backend startup.');
  if (!(await listening(5173))) {
    process.env.VITE_DEV_PROXY_TARGET = 'http://127.0.0.1:' + port;
    start(frontend, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--strictPort']);
  }
  console.log('Roomie http://127.0.0.1:5173/');
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
