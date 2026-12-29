import { findAllEnvReferences } from '../hover/findEnvReference';
import { resolveEnv, type EnvSource } from '../hover/hoverContent';

export interface EnvProblem {
  name: string;
  line: number;
  start: number;
  end: number;
  message: string;
}

export function diagnoseText(
  text: string,
  envSources: EnvSource[],
  templateSources: EnvSource[],
  ignored: ReadonlySet<string>,
): EnvProblem[] {
  if (envSources.length === 0) {
    return [];
  }

  const where = describeFiles(envSources.map((source) => source.fileName));
  const problems: EnvProblem[] = [];
  text.split(/\r?\n/).forEach((line, index) => {
    for (const reference of findAllEnvReferences(line)) {
      if (ignored.has(reference.name)) {
        continue;
      }
      const resolved = resolveEnv(reference.name, envSources, templateSources);
      if (resolved.found) {
        continue;
      }
      problems.push({
        name: reference.name,
        line: index,
        start: reference.nameStart,
        end: reference.nameEnd,
        message: buildMessage(where, resolved.templateName, templateSources),
      });
    }
  });
  return problems;
}

function buildMessage(where: string, listedIn: string | undefined, templates: EnvSource[]): string {
  if (listedIn) {
    return `Not set in ${where}. It is listed in ${listedIn}.`;
  }
  if (templates.length > 0) {
    return `Not set in ${where}, and not listed in ${templates[0].fileName}.`;
  }
  return `Not set in ${where}.`;
}

function describeFiles(names: string[]): string {
  if (names.length <= 3) {
    return names.join(' or ');
  }
  return `${names.slice(0, 2).join(', ')} and ${names.length - 2} more`;
}
