import * as vscode from 'vscode';
import { directoriesUpTo } from '../envfiles/directories';
import { pickEnvFiles } from '../envfiles/pickEnvFiles';
import type { EnvSource } from '../hover/hoverContent';
import { parseEnv } from '../parser/parseEnv';
import { readText } from './findEnvFiles';

export interface EnvContext {
  directory: vscode.Uri;
  env: EnvSource[];
  templates: EnvSource[];
}

export class EnvStore implements vscode.Disposable {
  private readonly cache = new Map<string, Promise<EnvContext | undefined>>();
  private readonly changed = new vscode.EventEmitter<void>();
  private readonly watcher: vscode.FileSystemWatcher;
  readonly onDidChange = this.changed.event;

  constructor() {
    this.watcher = vscode.workspace.createFileSystemWatcher('**/.env*');
    const invalidate = () => {
      this.cache.clear();
      this.changed.fire();
    };
    this.watcher.onDidChange(invalidate);
    this.watcher.onDidCreate(invalidate);
    this.watcher.onDidDelete(invalidate);
  }

  contextFor(document: vscode.Uri): Promise<EnvContext | undefined> {
    const directories = directoryUris(document);
    const key = directories[0]?.toString() ?? '';
    let context = this.cache.get(key);
    if (!context) {
      context = load(directories);
      this.cache.set(key, context);
    }
    return context;
  }

  dispose(): void {
    this.watcher.dispose();
    this.changed.dispose();
  }
}

function directoryUris(document: vscode.Uri): vscode.Uri[] {
  const folder =
    vscode.workspace.getWorkspaceFolder(document) ??
    (document.scheme === 'untitled' ? vscode.workspace.workspaceFolders?.[0] : undefined);
  if (document.scheme === 'untitled') {
    return folder ? [folder.uri] : [];
  }
  const rootPath = folder ? folder.uri.path : vscode.Uri.joinPath(document, '..').path;
  return directoriesUpTo(document.path, rootPath).map((path) => document.with({ path }));
}

async function load(directories: vscode.Uri[]): Promise<EnvContext | undefined> {
  for (const directory of directories) {
    const picked = pickEnvFiles(await listFiles(directory));
    if (picked.env.length === 0 && picked.templates.length === 0) {
      continue;
    }
    const [env, templates] = await Promise.all([
      readSources(directory, picked.env),
      readSources(directory, picked.templates),
    ]);
    return { directory, env, templates };
  }
  return undefined;
}

async function listFiles(directory: vscode.Uri): Promise<string[]> {
  try {
    const entries = await vscode.workspace.fs.readDirectory(directory);
    return entries.filter(([, type]) => (type & vscode.FileType.File) !== 0).map(([name]) => name);
  } catch {
    return [];
  }
}

async function readSources(directory: vscode.Uri, names: string[]): Promise<EnvSource[]> {
  const sources = await Promise.all(
    names.map(async (fileName): Promise<EnvSource | undefined> => {
      try {
        return { fileName, values: parseEnv(await readText(directory, fileName)).values };
      } catch {
        return undefined;
      }
    }),
  );
  return sources.filter((source): source is EnvSource => source !== undefined);
}
