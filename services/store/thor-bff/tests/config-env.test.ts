import { expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadRepositoryEnv } from '../src/config';

function project(env: string) {
  const root = mkdtempSync(join(tmpdir(), 'thor-env-'));
  mkdirSync(join(root, '.flisk'));
  writeFileSync(join(root, '.flisk/project.json'), '{}');
  writeFileSync(join(root, '.env'), env);
  mkdirSync(join(root, 'services/app'), { recursive: true });
  return root;
}

test('loadRepositoryEnv parses the project .env found from a subfolder (dotenv parse)', () => {
  const root = project('THOR_STORE_ID=abc\nTHOR_CHANNEL="web shop"\n# comment\nTHOR_MARKET=us\n');
  const env = loadRepositoryEnv(join(root, 'services/app'), {});
  expect(env).toEqual({ THOR_STORE_ID: 'abc', THOR_CHANNEL: 'web shop', THOR_MARKET: 'us' });
});

test('loadRepositoryEnv lets the process environment override .env and prints nothing', () => {
  const root = project('THOR_STORE_ID=abc\n');
  const out: unknown[] = [];
  const log = console.log; console.log = (...a) => { out.push(a); };
  try {
    const env = loadRepositoryEnv(root, { THOR_STORE_ID: 'from-process' });
    expect(env.THOR_STORE_ID).toBe('from-process');
  } finally { console.log = log; }
  expect(out).toEqual([]);
});

test('loadRepositoryEnv returns only the overrides without a .env file', () => {
  const root = mkdtempSync(join(tmpdir(), 'thor-env-'));
  mkdirSync(join(root, '.flisk'));
  writeFileSync(join(root, '.flisk/project.json'), '{}');
  expect(loadRepositoryEnv(root, { A: '1' })).toEqual({ A: '1' });
});
