import { URL } from 'node:url';
import { readFileSync } from 'node:fs';
const schema = JSON.parse(readFileSync(new URL('../schema/resource.schema.json', import.meta.url), 'utf8'));
const drivePattern = new RegExp(schema.properties.resources.items.properties.driveUrl.pattern);
const timestamp = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) && Number.isFinite(Date.parse(value));

const fail = message => { throw new Error(message); };
const keys = (value, allowed, context) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(context + ': expected an object');
  for (const key of Object.keys(value)) if (!allowed.includes(key)) fail(context + ': unexpected field ' + key);
};
const str = (value, name, max) => {
  if (typeof value !== 'string' || !value.trim() || value.length > max) fail(name + ': invalid string');
};
export function validateCatalogue(data) {
  keys(data, ['schemaVersion', 'updatedAt', 'resources'], 'catalogue');
  if (data.schemaVersion !== 1) fail('schemaVersion must be 1');
  if (data.updatedAt !== null && !timestamp(data.updatedAt)) fail('updatedAt must be an ISO timestamp or null');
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
    if (!drivePattern.test(r.driveUrl)) fail(at + '.driveUrl: expected a direct file link');
    const url = new URL(r.driveUrl);
    if (url.protocol !== 'https:' || !['drive.google.com','docs.google.com'].includes(url.hostname) || url.username || url.password || (url.port && url.port !== '443')) fail(at + '.driveUrl: invalid Google Drive URL');
    const filePath = /^\/file\/d\/[A-Za-z0-9_-]{10,}(?:\/view|\/preview)?\/?$/;
    const docsPath = /^\/(document|spreadsheets|presentation)\/d\/[A-Za-z0-9_-]{10,}(?:\/edit|\/view|\/preview)?\/?$/;
    const openLink = url.pathname === '/open' && /^[A-Za-z0-9_-]{10,}$/.test(url.searchParams.get('id') ?? '');
    if (!(url.hostname === 'drive.google.com' ? filePath.test(url.pathname) || openLink : docsPath.test(url.pathname))) fail(at + '.driveUrl: expected a direct file link');
    if ('approvedAt' in r && r.approvedAt !== null && !timestamp(r.approvedAt)) fail(at + '.approvedAt: invalid timestamp');
  });
  return data;
}
