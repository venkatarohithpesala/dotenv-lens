import * as vscode from 'vscode';
import { DEFAULT_IGNORED_KEYS } from '../envfiles/defaults';
import { diagnoseText } from '../envfiles/diagnose';
import type { EnvStore } from './envStore';
import { ENV_LANGUAGES } from './languages';

export const DIAGNOSTIC_SOURCE = 'DotEnv Lens';
export const DIAGNOSTIC_CODE = 'missing-env-var';

const SCHEMES = ['file', 'untitled'];
const DELAY_MS = 300;

export function registerDiagnostics(store: EnvStore): vscode.Disposable {
  const collection = vscode.languages.createDiagnosticCollection('dotenvlens');
  const timers = new Map<string, ReturnType<typeof setTimeout>>();

  async function refresh(document: vscode.TextDocument): Promise<void> {
    if (!ENV_LANGUAGES.includes(document.languageId) || !SCHEMES.includes(document.uri.scheme)) {
      return;
    }
    const settings = vscode.workspace.getConfiguration('dotenvlens');
    const context = settings.get<boolean>('diagnostics.enabled', true)
      ? await store.contextFor(document.uri)
      : undefined;
    if (!context) {
      collection.delete(document.uri);
      return;
    }

    const ignored = new Set(settings.get<string[]>('ignoredKeys', DEFAULT_IGNORED_KEYS));
    const problems = diagnoseText(document.getText(), context.env, context.templates, ignored);
    collection.set(
      document.uri,
      problems.map((problem) => {
        const range = new vscode.Range(problem.line, problem.start, problem.line, problem.end);
        const diagnostic = new vscode.Diagnostic(
          range,
          problem.message,
          vscode.DiagnosticSeverity.Warning,
        );
        diagnostic.source = DIAGNOSTIC_SOURCE;
        diagnostic.code = DIAGNOSTIC_CODE;
        return diagnostic;
      }),
    );
  }

  function schedule(document: vscode.TextDocument): void {
    const key = document.uri.toString();
    clearTimeout(timers.get(key));
    timers.set(
      key,
      setTimeout(() => {
        timers.delete(key);
        void refresh(document);
      }, DELAY_MS),
    );
  }

  function refreshAll(): void {
    vscode.workspace.textDocuments.forEach((document) => void refresh(document));
  }

  refreshAll();

  return vscode.Disposable.from(
    collection,
    vscode.workspace.onDidOpenTextDocument((document) => void refresh(document)),
    vscode.workspace.onDidChangeTextDocument((event) => schedule(event.document)),
    vscode.workspace.onDidCloseTextDocument((document) => collection.delete(document.uri)),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration('dotenvlens')) {
        refreshAll();
      }
    }),
    store.onDidChange(refreshAll),
    { dispose: () => timers.forEach((timer) => clearTimeout(timer)) },
  );
}
