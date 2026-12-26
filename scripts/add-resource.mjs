import fs from 'node:fs';
import { validateCatalogue } from './catalogue-validation.mjs';
const file = new URL('../catalog/resources.json', import.meta.url);
try {
  if (process.argv.length !== 3) throw new Error('Usage: node scripts/add-resource.mjs approved-resource.json');
  const data = validateCatalogue(JSON.parse(fs.readFileSync(file, 'utf8')));
  const resource = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const next = validateCatalogue({ ...data, updatedAt: new Date().toISOString(), resources: [...data.resources, resource] });
  const temp = new URL('./resources.json.tmp', file);
  fs.writeFileSync(temp, JSON.stringify(next, null, 2) + '\n', { flag: 'wx' });
  try { fs.renameSync(temp, file); } catch (error) { fs.unlinkSync(temp); throw error; }
  console.log('Added approved resource. Review the diff before opening a PR.');
} catch (error) { console.error(error.message); process.exitCode = 1; }
