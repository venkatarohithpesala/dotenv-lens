export function directoriesUpTo(filePath: string, rootPath: string): string[] {
  const root = rootPath.replace(/\/+$/, '');
  const first = parentOf(filePath);
  if (first !== root && !first.startsWith(`${root}/`)) {
    return [first];
  }

  const directories: string[] = [];
  let current = first;
  while (current !== root) {
    directories.push(current);
    current = parentOf(current);
  }
  directories.push(root);
  return directories;
}

function parentOf(path: string): string {
  const index = path.lastIndexOf('/');
  return index <= 0 ? '' : path.slice(0, index);
}
