import { describe, expect, it } from 'vitest';
import { findAllEnvReferences } from '../src/hover/findEnvReference';

describe('findAllEnvReferences', () => {
  it('returns nothing for a line without process.env', () => {
    expect(findAllEnvReferences('const a = 1;')).toEqual([]);
  });

  it('finds a dotted reference and the span of its name', () => {
    const line = 'const url = process.env.DATABASE_URL;';
    const [reference] = findAllEnvReferences(line);
    expect(reference.name).toBe('DATABASE_URL');
    expect(line.slice(reference.start, reference.end)).toBe('process.env.DATABASE_URL');
    expect(line.slice(reference.nameStart, reference.nameEnd)).toBe('DATABASE_URL');
  });

  it('finds the name span inside single quoted brackets', () => {
    const line = "const port = process.env['PORT'];";
    const [reference] = findAllEnvReferences(line);
    expect(reference.name).toBe('PORT');
    expect(line.slice(reference.nameStart, reference.nameEnd)).toBe('PORT');
  });

  it('finds the name span inside double quoted brackets with spaces', () => {
    const line = 'x = process.env[ "PORT" ];';
    const [reference] = findAllEnvReferences(line);
    expect(line.slice(reference.nameStart, reference.nameEnd)).toBe('PORT');
  });

  it('finds every reference on a line, in order', () => {
    const references = findAllEnvReferences('f(process.env.A, process.env["B"], process.env.C)');
    expect(references.map((reference) => reference.name)).toEqual(['A', 'B', 'C']);
  });

  it('ignores lookalikes', () => {
    expect(findAllEnvReferences('process.environment.A myprocess.env.B process.env')).toEqual([]);
  });
});
