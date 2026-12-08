import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createApp } from './app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env.local') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = createApp();
const PORT = Number(process.env.PORT || 4000);

app.listen(PORT, () => {
  console.log(`MindNest Database & API Server running at http://localhost:${PORT}`);
});
