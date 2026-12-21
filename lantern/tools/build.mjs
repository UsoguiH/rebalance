// Joins src/* in order into the single deliverable, lantern/index.html. No bundling, no minifying.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), src = path.join(root, 'src');
const out = fs.readdirSync(src).sort().map(f => fs.readFileSync(path.join(src, f), 'utf8').trimEnd()).join('\n\n') + '\n';
fs.writeFileSync(path.join(root, 'index.html'), out); console.log('index.html', (out.length / 1024).toFixed(0) + ' KB');
