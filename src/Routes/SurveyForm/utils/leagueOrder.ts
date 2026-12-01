import type { SurveyData } from "../../../types/quinipolo";
import { getPlenoIndex, MAX_QUINIPOLO_MATCHES } from "../../../utils/plenoMatch";

export const LEAGUE_ORDER: readonly string[] = [
  "CL",
  "CLF",
  "DHM",
  "DHF",
  "PDM",
  "PDF",
  "SDM",
  "SEL. M",
  "SEL. F",
];

export function getLeagueSortIndex(leagueId?: string | null): number {
  const idx = LEAGUE_ORDER.indexOf(leagueId ?? "");
  return idx === -1 ? LEAGUE_ORDER.length : idx;
}

export function sortMatchesByLeague(matches: SurveyData[]): SurveyData[] {
  if (matches.length === 0) return matches;
  // A full 15-match slip keeps slot 15 (index 14) fixed, including when it
  // is not yet flagged, so ordering stays the same as before.
  let rest: SurveyData[];
  let pleno: SurveyData | undefined;
  if (matches.length >= MAX_QUINIPOLO_MATCHES) {
    rest = matches.slice(0, 14);
    pleno = matches[14];
  } else {
    const plenoIndex = getPlenoIndex(matches);
    pleno = matches[plenoIndex];
    rest = matches.filter((_, index) => index !== plenoIndex);
  }
  const sorted = [...rest].sort(
    (a, b) => getLeagueSortIndex(a.leagueId) - getLeagueSortIndex(b.leagueId),
  );
  return pleno ? [...sorted, pleno] : sorted;
}
