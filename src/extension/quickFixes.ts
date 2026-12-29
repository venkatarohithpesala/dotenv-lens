import * as vscode from 'vscode';
import { pickAddTarget, pickTemplateTarget } from '../envfiles/pickEnvFiles';
import { DIAGNOSTIC_CODE, DIAGNOSTIC_SOURCE } from './diagnostics';
import type { EnvStore } from './envStore';
import { ENV_LANGUAGES } from './languages';

export const ADD_KEY_COMMAND = 'dotenvlens.addKey';
export const IGNORE_KEY_COMMAND = 'dotenvlens.ignoreKey';

export function registerQuickFixes(store: EnvStore): vscode.Disposable {
  return vscode.languages.registerCodeActionsProvider(
    ENV_LANGUAGES,
    {
      async provideCodeActions(document, _range, context) {
        const ours = context.diagnostics.filter(
          (diagnostic) =>
            diagnostic.source === DIAGNOSTIC_SOURCE && diagnostic.code === DIAGNOSTIC_CODE,
        );
        if (ours.length === 0) {
          return undefined;
        }
        const env = await store.contextFor(document.uri);
        if (!env) {
          return undefined;
        }

        const envFile = pickAddTarget(env.env.map((source) => source.fileName));
        const templateFile = pickTemplateTarget(env.templates.map((source) => source.fileName));
        const actions: vscode.CodeAction[] = [];

        for (const diagnostic of ours) {
          const name = document.getText(diagnostic.range);
          if (envFile) {
            const file = vscode.Uri.joinPath(env.directory, envFile);
            actions.push(fix(`Add ${name} to ${envFile}`, diagnostic, ADD_KEY_COMMAND, [file, name], true));
          }
          if (templateFile && !env.templates.some((source) => source.values.has(name))) {
            const file = vscode.Uri.joinPath(env.directory, templateFile);
            actions.push(
              fix(`Add ${name} to ${templateFile}`, diagnostic, ADD_KEY_COMMAND, [file, name], false),
            );
          }
          actions.push(
            fix(`Ignore ${name} in DotEnv Lens`, diagnostic, IGNORE_KEY_COMMAND, [name], false),
          );
        }
        return actions;
      },
    },
    { providedCodeActionKinds: [vscode.CodeActionKind.QuickFix] },
  );
}

function fix(
  title: string,
  diagnostic: vscode.Diagnostic,
  command: string,
  args: unknown[],
  preferred: boolean,
): vscode.CodeAction {
  const action = new vscode.CodeAction(title, vscode.CodeActionKind.QuickFix);
  action.diagnostics = [diagnostic];
  action.command = { command, title, arguments: args };
  action.isPreferred = preferred;
  return action;
}
