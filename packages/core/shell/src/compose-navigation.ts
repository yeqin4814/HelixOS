import type { ModuleManifest, NavigationEntry, Persona } from '@helix/plugins';

export function composeNavigation(
  modules: ModuleManifest[],
  currentPersona: Persona
): NavigationEntry[] {
  return modules
    .flatMap(m => m.navigation)
    .filter(item => item.personas.includes(currentPersona))
    .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
}
