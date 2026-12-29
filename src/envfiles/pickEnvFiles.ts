import { TEMPLATE_FILE_NAMES } from '../compare/fileRoles';

const ENV_PRIORITY = [
  '.env.local',
  '.env',
  '.env.development.local',
  '.env.development',
  '.env.test.local',
  '.env.test',
  '.env.production.local',
  '.env.production',
];
const NEVER_READ = ['.env.vault', '.env.keys'];
const ENV_NAME = /^\.env(\.[A-Za-z0-9_-]+)*$/;

export interface PickedEnvFiles {
  env: string[];
  templates: string[];
}

export function pickEnvFiles(names: string[]): PickedEnvFiles {
  const known = ENV_PRIORITY.filter((name) => names.includes(name));
  const others = names
    .filter(
      (name) =>
        ENV_NAME.test(name) &&
        !ENV_PRIORITY.includes(name) &&
        !TEMPLATE_FILE_NAMES.includes(name) &&
        !NEVER_READ.includes(name),
    )
    .sort();
  const templates = TEMPLATE_FILE_NAMES.filter((name) => names.includes(name));
  return { env: [...known, ...others], templates };
}

export function pickAddTarget(envFiles: string[]): string | undefined {
  return envFiles.includes('.env') ? '.env' : envFiles[0];
}

export function pickTemplateTarget(templateFiles: string[]): string | undefined {
  return templateFiles.includes('.env.example') ? '.env.example' : templateFiles[0];
}
