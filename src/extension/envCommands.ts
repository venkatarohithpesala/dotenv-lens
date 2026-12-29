import * as vscode from 'vscode';
import { DEFAULT_IGNORED_KEYS } from '../envfiles/defaults';
import { appendKey } from '../envfiles/envEdit';
import { parseEnv } from '../parser/parseEnv';

export async function addKeyToFile(file: vscode.Uri, name: string): Promise<void> {
  const document = await vscode.workspace.openTextDocument(file);
  const text = document.getText();
  if (parseEnv(text).values.has(name)) {
    return;
  }

  const addition = appendKey(text, name).slice(text.length);
  const edit = new vscode.WorkspaceEdit();
  edit.insert(file, document.positionAt(text.length), addition);
  if (await vscode.workspace.applyEdit(edit)) {
    await document.save();
    const fileName = file.path.split('/').pop();
    vscode.window.setStatusBarMessage(`DotEnv Lens: added ${name} to ${fileName}`, 4000);
  }
}

export async function ignoreKey(name: string): Promise<void> {
  const settings = vscode.workspace.getConfiguration('dotenvlens');
  const current = settings.get<string[]>('ignoredKeys', DEFAULT_IGNORED_KEYS);
  if (current.includes(name)) {
    return;
  }
  await settings.update('ignoredKeys', [...current, name], vscode.ConfigurationTarget.Global);
}
