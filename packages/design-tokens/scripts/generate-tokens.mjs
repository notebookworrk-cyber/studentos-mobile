import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { tokens } from '../dist/tokens.js';

const out = fileURLToPath(new URL('../tokens.json', import.meta.url));
writeFileSync(out, JSON.stringify(tokens, null, 2) + '\n');
console.log('Generated tokens.json');
