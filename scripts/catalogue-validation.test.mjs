import test from 'node:test';
import assert from 'node:assert/strict';
import { validateCatalogue } from './catalogue-validation.mjs';
const resource = { id:'math-1', title:'Math notes', semester:1, subject:'Math', category:'NOTE', driveUrl:'https://drive.google.com/file/d/ExampleId123/view', uploaderName:'Example' };
const catalogue = (...resources) => ({schemaVersion:1, updatedAt:null, resources});
test('accepts empty and valid catalogues', () => {
  assert.doesNotThrow(() => validateCatalogue(catalogue()));
  assert.doesNotThrow(() => validateCatalogue(catalogue(resource)));
});
test('rejects duplicates and invalid fields', () => {
  assert.throws(() => validateCatalogue(catalogue(resource,resource)));
  for (const patch of [{semester:9},{category:'UNKNOWN'},{uploaderName:''},{email:'private@example.com'}]) assert.throws(() => validateCatalogue(catalogue({...resource,...patch})));
});
test('rejects unsafe or non-file links', () => {
  for (const driveUrl of ['http://drive.google.com/file/d/ExampleId123/view','https://drive.google.com.evil.test/file/d/ExampleId123/view','https://drive.google.com/','https://drive.google.com/drive/folders/ExampleId123','https://user@drive.google.com/file/d/ExampleId123/view']) assert.throws(() => validateCatalogue(catalogue({...resource,driveUrl})));
});

test('admin CLI adds a resource and rejects duplicates without modifying the catalogue', async () => {
  const fs = await import('node:fs/promises');
  const os = await import('node:os');
  const path = await import('node:path');
  const { spawnSync } = await import('node:child_process');
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'study-vault-'));
  try {
    await fs.mkdir(path.join(root, 'scripts'));
    await fs.mkdir(path.join(root, 'catalog'));
    await fs.mkdir(path.join(root, 'schema'));
    await fs.copyFile(new URL('../schema/resource.schema.json', import.meta.url), path.join(root, 'schema', 'resource.schema.json'));
    for (const name of ['add-resource.mjs', 'catalogue-validation.mjs']) {
      await fs.copyFile(new URL(name, import.meta.url), path.join(root, 'scripts', name));
    }
    const file = path.join(root, 'catalog', 'resources.json');
    const input = path.join(root, 'approved.json');
    await fs.writeFile(file, JSON.stringify(catalogue()));
    await fs.writeFile(input, JSON.stringify(resource));
    const run = () => spawnSync(process.execPath, [path.join(root, 'scripts', 'add-resource.mjs'), input], { encoding: 'utf8' });
    const first = run();
    assert.equal(first.status, 0, first.stderr);
    const saved = await fs.readFile(file, 'utf8');
    assert.deepEqual(JSON.parse(saved).resources, [resource]);
    assert.ok(Number.isFinite(Date.parse(JSON.parse(saved).updatedAt)));
    assert.equal(run().status, 1);
    assert.equal(await fs.readFile(file, 'utf8'), saved);
    await fs.writeFile(input, JSON.stringify({...resource, id:'bad', driveUrl:'https://example.com/file'}));
    assert.equal(run().status, 1);
    assert.equal(await fs.readFile(file, 'utf8'), saved);
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test('rejects non-ISO timestamps', () => {
  assert.throws(() => validateCatalogue({...catalogue(), updatedAt:'2026'}));
  assert.throws(() => validateCatalogue(catalogue({...resource, approvedAt:'tomorrow'})));
  assert.doesNotThrow(() => validateCatalogue({...catalogue(resource), updatedAt:'2026-12-26T12:00:00Z'}));
});
