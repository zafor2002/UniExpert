// Latest scores from the matching API, shared between screens for this browser tab
const KEY = 'uniexpert_match_scores';

// The sample capstone project, and the matching engine's score for its advisor (exp-1)
export const DEMO_PROJECT_TITLE = 'EdgeShield: BLE-Based ECG Monitoring with TinyML Anomaly Detection';
export const DEMO_MATCH_SCORE = 73;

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
