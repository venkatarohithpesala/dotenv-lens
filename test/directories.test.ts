import { describe, expect, it } from 'vitest';
import { directoriesUpTo } from '../src/envfiles/directories';

describe('directoriesUpTo', () => {
  it('lists the folders from the file up to the root, nearest first', () => {
    expect(directoriesUpTo('/work/app/client/src/App.jsx', '/work/app')).toEqual([
      '/work/app/client/src',
      '/work/app/client',
      '/work/app',
    ]);
  });

  it('returns only the root for a file directly inside it', () => {
    expect(directoriesUpTo('/work/app/index.js', '/work/app')).toEqual(['/work/app']);
  });

  it('ignores a trailing slash on the root', () => {
    expect(directoriesUpTo('/work/app/src/a.js', '/work/app/')).toEqual(['/work/app/src', '/work/app']);
  });

  it('works with a Windows style drive letter in the path', () => {
    expect(directoriesUpTo('/c:/Users/me/app/client/App.jsx', '/c:/Users/me/app')).toEqual([
      '/c:/Users/me/app/client',
      '/c:/Users/me/app',
    ]);
  });

  it('returns only the file folder when the file is outside the root', () => {
    expect(directoriesUpTo('/other/place/a.js', '/work/app')).toEqual(['/other/place']);
  });

  it('does not treat a folder with the same prefix as inside the root', () => {
    expect(directoriesUpTo('/work/app-two/a.js', '/work/app')).toEqual(['/work/app-two']);
  });
});
