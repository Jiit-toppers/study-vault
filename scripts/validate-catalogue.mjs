import fs from 'node:fs';
import { URL } from 'node:url';

const file = new URL('../catalog/resources.json', import.meta.url);
let data;
try { data = JSON.parse(fs.readFileSync(file, 'utf8')); }
catch (error) { console.error('Catalogue JSON is invalid:', error.message); process.exit(1); }
const fail = message => { throw new Error(message); };
const keys = (value, allowed, context) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(context + ': expected an object');
  for (const key of Object.keys(value)) if (!allowed.includes(key)) fail(context + ': unexpected field ' + key);
};
const str = (value, name, max) => {
  if (typeof value !== 'string' || !value.trim() || value.length > max) fail(name + ': invalid string');
};
try {
  keys(data, ['schemaVersion', 'updatedAt', 'resources'], 'catalogue');
  if (data.schemaVersion !== 1) fail('schemaVersion must be 1');
  if (data.updatedAt !== null && (typeof data.updatedAt !== 'string' || !Number.isFinite(Date.parse(data.updatedAt)))) fail('updatedAt must be an ISO timestamp or null');
  if (!Array.isArray(data.resources) || data.resources.length > 10000) fail('resources must be an array with at most 10000 records');
  const ids = new Set();
  const categories = new Set(['NOTE','PYQ','ASSIGNMENT','LAB','TUTORIAL','BOOK','CHEAT_SHEET','OTHER']);
  data.resources.forEach((r, index) => {
    const at = 'resources[' + index + ']';
    keys(r, ['id','title','semester','subject','category','driveUrl','uploaderName','approvedAt'], at);
    str(r.id, at + '.id', 100);
    if (!/^[a-zA-Z0-9_-]+$/.test(r.id) || ids.has(r.id)) fail(at + '.id: invalid or duplicate ID');
    ids.add(r.id);
    str(r.title, at + '.title', 180);
    if (!Number.isInteger(r.semester) || r.semester < 1 || r.semester > 8) fail(at + '.semester: expected 1–8');
    str(r.subject, at + '.subject', 100);
    if (!categories.has(r.category)) fail(at + '.category: unsupported category');
    str(r.uploaderName, at + '.uploaderName', 120);
    str(r.driveUrl, at + '.driveUrl', 2048);
    const url = new URL(r.driveUrl);
    if (url.protocol !== 'https:' || !['drive.google.com','docs.google.com'].includes(url.hostname) || url.username || url.password || (url.port && url.port !== '443')) fail(at + '.driveUrl: invalid Google Drive URL');
    if ('approvedAt' in r && r.approvedAt !== null && (typeof r.approvedAt !== 'string' || !Number.isFinite(Date.parse(r.approvedAt)))) fail(at + '.approvedAt: invalid timestamp');
  });
  console.log('Study Vault catalogue valid: ' + data.resources.length + ' approved resources');
} catch (error) { console.error('Catalogue validation failed:', error.message); process.exitCode = 1; }
