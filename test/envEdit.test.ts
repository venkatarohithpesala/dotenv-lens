import { describe, expect, it } from 'vitest';
import { appendKey } from '../src/envfiles/envEdit';

describe('appendKey', () => {
  it('writes the key into an empty file', () => {
    expect(appendKey('', 'API_KEY')).toBe('API_KEY=\n');
  });

  it('adds the key after the last line', () => {
    expect(appendKey('PORT=3000\n', 'API_KEY')).toBe('PORT=3000\nAPI_KEY=\n');
  });

  it('adds a line break first when the file does not end with one', () => {
    expect(appendKey('PORT=3000', 'API_KEY')).toBe('PORT=3000\nAPI_KEY=\n');
  });

  it('keeps Windows line endings', () => {
    expect(appendKey('PORT=3000\r\n', 'API_KEY')).toBe('PORT=3000\r\nAPI_KEY=\r\n');
    expect(appendKey('PORT=3000', 'API_KEY')).toBe('PORT=3000\nAPI_KEY=\n');
    expect(appendKey('A=1\r\nB=2', 'C')).toBe('A=1\r\nB=2\r\nC=\r\n');
  });

  it('only appends and never changes the existing text', () => {
    const text = '# comment\nPORT=3000\n';
    expect(appendKey(text, 'X').startsWith(text)).toBe(true);
  });
});
