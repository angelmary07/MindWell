import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const services = [
  { name: 'database', dir: 'database', color: '\x1b[35m' },
  { name: 'app', dir: 'app', color: '\x1b[36m' },
  { name: 'website', dir: 'website', color: '\x1b[32m' },
  { name: 'admin', dir: 'admin', color: '\x1b[33m' },
];

const resetColor = '\x1b[0m';
const children = [];

console.log('Starting MindNest 4-service ecosystem...\n');
console.log('  • database/ -> http://localhost:4000');
console.log('  • app/      -> http://localhost:3000');
console.log('  • website/  -> http://localhost:3001');
console.log('  • admin/    -> http://localhost:3002\n');

for (const svc of services) {
  const child = spawn('npm', ['run', 'dev'], {
    cwd: path.join(rootDir, svc.dir),
    shell: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  child.stdout.on('data', (chunk) => {
    const lines = chunk.toString().split(/\r?\n/).filter(Boolean);
    for (const line of lines) {
      console.log(`${svc.color}[${svc.name}]${resetColor} ${line}`);
    }
  });

  child.stderr.on('data', (chunk) => {
    const lines = chunk.toString().split(/\r?\n/).filter(Boolean);
    for (const line of lines) {
      console.error(`${svc.color}[${svc.name}]${resetColor} ${line}`);
    }
  });

  children.push(child);
}

function shutdown() {
  for (const child of children) {
    child.kill('SIGINT');
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
