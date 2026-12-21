import path from 'node:path';

// Addon local: registra el panel «Screen reader» en el manager de Storybook.
export function managerEntries(entry: string[] = []) {
  return [...entry, path.join(import.meta.dirname, 'manager.tsx')];
}
