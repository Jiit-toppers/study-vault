import fs from 'node:fs';
import { validateCatalogue } from './catalogue-validation.mjs';
try {
  const data = validateCatalogue(JSON.parse(fs.readFileSync(new URL('../catalog/resources.json', import.meta.url), 'utf8')));
  console.log('Study Vault catalogue valid: ' + data.resources.length + ' approved resources');
} catch (error) { console.error('Catalogue validation failed:', error.message); process.exitCode = 1; }
