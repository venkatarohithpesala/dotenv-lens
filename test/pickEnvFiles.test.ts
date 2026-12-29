import { describe, expect, it } from 'vitest';
import { pickAddTarget, pickEnvFiles, pickTemplateTarget } from '../src/envfiles/pickEnvFiles';

describe('pickEnvFiles', () => {
  it('orders env files with .env.local and .env first', () => {
    const picked = pickEnvFiles(['.env.production', '.env', '.env.development', '.env.local']);
    expect(picked.env).toEqual(['.env.local', '.env', '.env.development', '.env.production']);
  });

  it('puts the local version of a mode file before the mode file', () => {
    const picked = pickEnvFiles(['.env.development', '.env.development.local']);
    expect(picked.env).toEqual(['.env.development.local', '.env.development']);
  });

  it('adds other env style files after the known ones, in alphabetical order', () => {
    const picked = pickEnvFiles(['.env.staging', '.env', '.env.ci']);
    expect(picked.env).toEqual(['.env', '.env.ci', '.env.staging']);
  });

  it('keeps template files out of the env list', () => {
    const picked = pickEnvFiles(['.env', '.env.example', '.env.template', '.env.sample']);
    expect(picked.env).toEqual(['.env']);
    expect(picked.templates).toEqual(['.env.template', '.env.example', '.env.sample']);
  });

  it('never reads vault or key files', () => {
    const picked = pickEnvFiles(['.env', '.env.vault', '.env.keys']);
    expect(picked.env).toEqual(['.env']);
  });

  it('ignores files that only look similar', () => {
    const picked = pickEnvFiles(['.envrc', 'env', '.environment', 'config.js', '.env.bak~']);
    expect(picked.env).toEqual([]);
    expect(picked.templates).toEqual([]);
  });

  it('returns empty lists for an empty folder', () => {
    expect(pickEnvFiles([])).toEqual({ env: [], templates: [] });
  });
});

describe('pickAddTarget', () => {
  it('prefers .env', () => {
    expect(pickAddTarget(['.env.local', '.env'])).toBe('.env');
  });

  it('falls back to the first env file', () => {
    expect(pickAddTarget(['.env.local', '.env.development'])).toBe('.env.local');
  });

  it('returns undefined when there is none', () => {
    expect(pickAddTarget([])).toBeUndefined();
  });
});

describe('pickTemplateTarget', () => {
  it('prefers .env.example', () => {
    expect(pickTemplateTarget(['.env.template', '.env.example'])).toBe('.env.example');
  });

  it('falls back to the first template', () => {
    expect(pickTemplateTarget(['.env.sample'])).toBe('.env.sample');
  });

  it('returns undefined when there is none', () => {
    expect(pickTemplateTarget([])).toBeUndefined();
  });
});
