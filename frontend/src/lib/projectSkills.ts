/** Skills of the project being drafted: the reviewed list, else the extracted one. */
export function projectSkills(): string[] {
  try {
    const reviewed = JSON.parse(sessionStorage.getItem('uniexpert_skills') || '[]');
    if (reviewed.length) return reviewed.map((s: { name: string }) => s.name);
    return JSON.parse(sessionStorage.getItem('uniexpert_extracted') || 'null')?.prerequisite_skills ?? [];
  } catch {
    return [];
  }
}
