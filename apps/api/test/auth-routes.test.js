import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

let server;
let baseUrl;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test('health endpoint remains available', async () => {
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, 'ok');
});

test('registration rejects malformed input before touching the database', async () => {
  const response = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Cliente', email: 'email-invalido', password: 'senha-segura-123' })
  });

  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, 'Revise os dados informados.');
});

test('registration reports missing mail configuration instead of creating an unusable account', async () => {
  const variableNames = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'MAIL_FROM'];
  const previous = Object.fromEntries(variableNames.map((name) => [name, process.env[name]]));
  variableNames.forEach((name) => delete process.env[name]);

  try {
    const response = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Cliente Teste',
        email: 'cliente@example.com',
        password: 'senha-segura-123'
      })
    });

    assert.equal(response.status, 503);
    assert.match((await response.json()).error, /envio de e-mails não está configurado/);
  } finally {
    variableNames.forEach((name) => {
      if (previous[name] === undefined) delete process.env[name];
      else process.env[name] = previous[name];
    });
  }
});
