import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectAuthPrompt, detectAuthResult, authCommand } from '../../src/authentication/serverAuth.js';

test('detects register prompt', () => {
  assert.equal(detectAuthPrompt('Please register with /register <password> <password>'), 'register');
});
test('detects login prompt', () => {
  assert.equal(detectAuthPrompt('Please log in using /login <password>'), 'login');
});
test('ignores normal chat', () => {
  assert.equal(detectAuthPrompt('Welcome to the server!'), null);
  assert.equal(detectAuthPrompt(''), null);
});
test('builds commands only with a password', () => {
  assert.equal(authCommand('register', 'secret123'), '/register secret123 secret123');
  assert.equal(authCommand('login', 'secret123'), '/login secret123');
  assert.equal(authCommand('login', ''), null);
  assert.equal(authCommand('other', 'secret123'), null);
});

test('auth result recovery', () => {
  assert.equal(detectAuthResult('This account is already registered!'), 'already-registered');
  assert.equal(detectAuthResult('You are not registered yet'), 'not-registered');
  assert.equal(detectAuthResult('Successfully logged in!'), 'ok');
  assert.equal(detectAuthResult('Wrong password!'), 'wrong-password');
  assert.equal(detectAuthPrompt('Please register yourself first'), 'register');
});
