import { describe, expect, it } from 'vitest';
import { diagnoseText } from '../src/envfiles/diagnose';
import type { EnvSource } from '../src/hover/hoverContent';

function source(fileName: string, entries: Record<string, string>): EnvSource {
  return { fileName, values: new Map(Object.entries(entries)) };
}

const NO_IGNORED = new Set<string>();

describe('diagnoseText', () => {
  it('reports a key that no env file defines', () => {
    const problems = diagnoseText(
      'const a = process.env.STRIPE_KEY;',
      [source('.env', { PORT: '3000' })],
      [],
      NO_IGNORED,
    );
    expect(problems).toEqual([
      { name: 'STRIPE_KEY', line: 0, start: 22, end: 32, message: 'Not set in .env.' },
    ]);
  });

  it('puts the range on the name only, not on process.env', () => {
    const line = 'const a = process.env.STRIPE_KEY;';
    const [problem] = diagnoseText(line, [source('.env', {})], [], NO_IGNORED);
    expect(line.slice(problem.start, problem.end)).toBe('STRIPE_KEY');
  });

  it('puts the range on the name inside brackets and quotes', () => {
    const line = "const a = process.env['STRIPE_KEY'];";
    const [problem] = diagnoseText(line, [source('.env', {})], [], NO_IGNORED);
    expect(line.slice(problem.start, problem.end)).toBe('STRIPE_KEY');
  });

  it('does not report keys that an env file defines, even with an empty value', () => {
    const problems = diagnoseText(
      'process.env.PORT; process.env.API_KEY;',
      [source('.env', { PORT: '3000', API_KEY: '' })],
      [],
      NO_IGNORED,
    );
    expect(problems).toEqual([]);
  });

  it('finds a key in a later env file', () => {
    const problems = diagnoseText(
      'process.env.API_URL',
      [source('.env', {}), source('.env.production', { API_URL: 'x' })],
      [],
      NO_IGNORED,
    );
    expect(problems).toEqual([]);
  });

  it('says when the template lists the missing key', () => {
    const [problem] = diagnoseText(
      'process.env.REDIS_URL',
      [source('.env', {})],
      [source('.env.example', { REDIS_URL: '' })],
      NO_IGNORED,
    );
    expect(problem.message).toBe('Not set in .env. It is listed in .env.example.');
  });

  it('says when the key is missing from the template too', () => {
    const [problem] = diagnoseText(
      'process.env.NEW_KEY',
      [source('.env', {})],
      [source('.env.example', { OTHER: '' })],
      NO_IGNORED,
    );
    expect(problem.message).toBe('Not set in .env, and not listed in .env.example.');
  });

  it('skips ignored keys', () => {
    const problems = diagnoseText(
      'process.env.NODE_ENV',
      [source('.env', {})],
      [],
      new Set(['NODE_ENV']),
    );
    expect(problems).toEqual([]);
  });

  it('reports nothing when the folder has no env file', () => {
    const problems = diagnoseText(
      'process.env.ANYTHING',
      [],
      [source('.env.example', { ANYTHING: '' })],
      NO_IGNORED,
    );
    expect(problems).toEqual([]);
  });

  it('reports the right line numbers and handles Windows line endings', () => {
    const text = 'const a = 1;\r\nconst b = process.env.ONE;\r\n\r\nconst c = process.env.TWO;';
    const problems = diagnoseText(text, [source('.env', {})], [], NO_IGNORED);
    expect(problems.map((problem) => [problem.name, problem.line])).toEqual([
      ['ONE', 1],
      ['TWO', 3],
    ]);
  });

  it('reports every reference on one line', () => {
    const problems = diagnoseText(
      'f(process.env.A, process.env.B)',
      [source('.env', {})],
      [],
      NO_IGNORED,
    );
    expect(problems.map((problem) => problem.name)).toEqual(['A', 'B']);
  });

  it('shortens the file list in the message when there are many env files', () => {
    const [problem] = diagnoseText(
      'process.env.X',
      [
        source('.env.local', {}),
        source('.env', {}),
        source('.env.development', {}),
        source('.env.production', {}),
      ],
      [],
      NO_IGNORED,
    );
    expect(problem.message).toBe('Not set in .env.local, .env and 2 more.');
  });
});
