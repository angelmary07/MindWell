import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbDir = path.resolve(__dirname, '..');
const testDbPath = path.join(dbDir, 'prisma', 'test.db');

export async function setup() {
  process.env.DATABASE_URL = 'file:./test.db';
  process.env.JWT_SECRET = 'mindnest-vitest-secret';

  execSync('npx prisma db push --force-reset --skip-generate', {
    cwd: dbDir,
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
    stdio: 'pipe',
  });
}

export async function teardown() {
  for (const suffix of ['', '-journal', '-wal', '-shm']) {
    const file = `${testDbPath}${suffix}`;
    if (fs.existsSync(file)) {
      fs.unlinkSync(file);
    }
  }
}
