export interface EnvReference {
  name: string;
  start: number;
  end: number;
}

export interface EnvReferenceDetail extends EnvReference {
  nameStart: number;
  nameEnd: number;
}

const ENV_ACCESS =
  /\bprocess\.env(?:\.([A-Za-z_][A-Za-z0-9_]*)|\[\s*(['"])([A-Za-z_][A-Za-z0-9_]*)\2\s*\])/dg;

export function findAllEnvReferences(line: string): EnvReferenceDetail[] {
  const references: EnvReferenceDetail[] = [];
  for (const match of line.matchAll(ENV_ACCESS)) {
    const start = match.index ?? 0;
    const nameSpan = match.indices?.[1] ?? match.indices?.[3];
    references.push({
      name: match[1] ?? match[3],
      start,
      end: start + match[0].length,
      nameStart: nameSpan ? nameSpan[0] : start,
      nameEnd: nameSpan ? nameSpan[1] : start + match[0].length,
    });
  }
  return references;
}

export function findEnvReference(line: string, character: number): EnvReference | undefined {
  const found = findAllEnvReferences(line).find(
    (reference) => character >= reference.start && character <= reference.end,
  );
  return found && { name: found.name, start: found.start, end: found.end };
}
