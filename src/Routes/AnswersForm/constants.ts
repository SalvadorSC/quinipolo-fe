import { AnswersType } from "./types";
import { clampMatchCount, MAX_QUINIPOLO_MATCHES } from "../../utils/plenoMatch";

/**
 * Blank answers for a quinipolo.
 * Called with no arguments this is the classic 15-match slip: Pleno at match 15.
 * `plenoIndex` overrides which slot is the Pleno (defaults to the last match).
 */
export const createInitialAnswers = (
  matchCount: number = MAX_QUINIPOLO_MATCHES,
  plenoIndex?: number
): AnswersType[] => {
  if (matchCount <= 0) return [];
  const count = clampMatchCount(matchCount);
  const pleno =
    plenoIndex !== undefined && plenoIndex >= 0 && plenoIndex < count
      ? plenoIndex
      : count - 1;

  return Array.from({ length: count }, (_, index) => {
    const isPleno = index === pleno;
    return {
      matchNumber: index + 1,
      chosenWinner: "",
      isGame15: isPleno,
      goalsHomeTeam: "",
      goalsAwayTeam: "",
      ...(isPleno
        ? { goalsHomeTeamExact: "", goalsAwayTeamExact: "" }
        : {}),
    };
  });
};
