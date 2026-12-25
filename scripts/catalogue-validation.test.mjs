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
