import test from 'node:test';
import assert from 'node:assert/strict';
import { REQUIRED_DOCS, computeDocHashes, checkDocsRead } from '../scripts/docs-gate.mjs';

test('docs-gate rejects missing docs_read', () => {
  const errs = checkDocsRead({}, '.');
  assert.ok(errs.length > 0);
  assert.match(errs[0], /missing docs_read/);
});

test('docs-gate rejects incomplete docs_read, short takeaway, and stale hash', () => {
  const hashes = computeDocHashes('.');
  const incomplete = {
    docs_read: {
      [REQUIRED_DOCS[0]]: { sha256: hashes[REQUIRED_DOCS[0]], takeaway: 'too short' },
      [REQUIRED_DOCS[1]]: { sha256: '0'.repeat(64), takeaway: 'Valid takeaway sentence about craft numbers.' },
    },
  };
  const errs = checkDocsRead(incomplete, '.');
  assert.ok(errs.some((e) => e.includes('at least 12 characters')));
  assert.ok(errs.some((e) => e.includes('is stale')));
  assert.ok(errs.some((e) => e.includes(REQUIRED_DOCS[2])));
});

test('docs-gate passes when all required docs have valid takeaways and exact current SHA-256 hashes (object or array)', () => {
  const hashes = computeDocHashes('.');
  const objState = {
    docs_read: Object.fromEntries(
      REQUIRED_DOCS.map((doc) => [doc, { sha256: hashes[doc], takeaway: `Read and applied rules from ${doc}.` }]),
    ),
  };
  assert.deepEqual(checkDocsRead(objState, '.'), []);

  const arrState = {
    docs_read: REQUIRED_DOCS.map((doc) => ({
      path: doc,
      sha256: hashes[doc],
      takeaway: `Read and applied rules from ${doc}.`,
    })),
  };
  assert.deepEqual(checkDocsRead(arrState, '.'), []);
});
