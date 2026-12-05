import test from 'node:test';
import assert from 'node:assert/strict';
import { createOpaqueToken, hashPassword, hashToken, verifyPassword } from '../src/lib/security.js';

test('opaque tokens are random, URL-safe, and stored as one-way hashes', () => {
  const first = createOpaqueToken();
  const second = createOpaqueToken();

  assert.match(first, /^[A-Za-z0-9_-]{43}$/);
  assert.notEqual(first, second);
  assert.notEqual(hashToken(first), first);
  assert.equal(hashToken(first), hashToken(first));
});

test('password hashes verify only the original password', async () => {
  const password = 'Coliseu-Senha-Segura-2026!';
  const encoded = await hashPassword(password);

  assert.match(encoded, /^scrypt\$32768\$8\$1\$/);
  assert.equal(await verifyPassword(password, encoded), true);
  assert.equal(await verifyPassword('outra-senha', encoded), false);
  assert.equal(await verifyPassword(password, 'invalid-hash'), false);
});
