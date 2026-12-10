// Latest scores from the matching API, shared between screens for this browser tab
const KEY = 'uniexpert_match_scores';

export function saveMatchScores(scores: Record<string, number>) {
  sessionStorage.setItem(KEY, JSON.stringify(scores));
}

export function getMatchScore(expertId: string): number | undefined {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? '{}')[expertId];
  } catch {
    return undefined;
  }
}
