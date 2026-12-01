import { SurveyData } from "../types/quinipolo";

/** A quinipolo has between 1 and 15 matches. 15 remains the default. */
export const MIN_QUINIPOLO_MATCHES = 1;
export const MAX_QUINIPOLO_MATCHES = 15;

/**
 * Index of the Pleno (Pleno al 15).
 * The match flagged `isGame15` wins; otherwise the last match is the Pleno.
 * Returns -1 for an empty list.
 */
export function getPlenoIndex(
  items: Array<{ isGame15?: boolean }> | null | undefined
): number {
  if (!items || items.length === 0) return -1;
  const flagged = items.findIndex((item) => item.isGame15 === true);
  return flagged >= 0 ? flagged : items.length - 1;
}

export function isPlenoAt(
  items: Array<{ isGame15?: boolean }> | null | undefined,
  index: number
): boolean {
  return getPlenoIndex(items) === index;
}

export function clampMatchCount(count: number): number {
  if (!Number.isFinite(count)) return MAX_QUINIPOLO_MATCHES;
  return Math.min(
    MAX_QUINIPOLO_MATCHES,
    Math.max(MIN_QUINIPOLO_MATCHES, Math.trunc(count))
  );
}

export function createEmptyMatch(isGame15: boolean): SurveyData {
  return {
    gameType: "waterpolo",
    homeTeam: "",
    awayTeam: "",
    date: null,
    isGame15,
  };
}

/** Default of 15 empty matches, Pleno on the last slot, matches today's create form. */
export function createEmptyQuinipolo(
  count: number = MAX_QUINIPOLO_MATCHES
): SurveyData[] {
  const size = count <= 0 ? 0 : clampMatchCount(count);
  return Array.from({ length: size }, (_, index) =>
    createEmptyMatch(index === size - 1)
  );
}

/**
 * Ensures only the last match is the Pleno.
 * Returns the same array when that is already true, so a 15-match list is left untouched.
 */
export function markLastMatchAsPleno<T extends { isGame15?: boolean }>(
  matches: T[]
): T[] {
  if (matches.length === 0) return matches;
  const last = matches.length - 1;
  const alreadyMarked =
    matches[last]?.isGame15 === true &&
    matches.every((match, index) => Boolean(match.isGame15) === (index === last));
  if (alreadyMarked) return matches;
  return matches.map((match, index) => ({
    ...match,
    isGame15: index === last,
  }));
}

/**
 * Resize a create-form list to `nextCount` matches.
 * The current Pleno stays last; regular matches are kept from the front.
 */
export function resizeQuinipolo(
  matches: SurveyData[],
  nextCount: number
): SurveyData[] {
  const count = clampMatchCount(nextCount);
  if (matches.length === 0) return createEmptyQuinipolo(count);

  const plenoIndex = getPlenoIndex(matches);
  const pleno: SurveyData = { ...matches[plenoIndex], isGame15: true };
  const regulars = matches
    .filter((_, index) => index !== plenoIndex)
    .map((match) => ({ ...match, isGame15: false }));

  if (count === 1) return [pleno];

  const neededRegulars = count - 1;
  const nextRegulars = regulars.slice(0, neededRegulars);
  while (nextRegulars.length < neededRegulars) {
    nextRegulars.push(createEmptyMatch(false));
  }
  return [...nextRegulars, pleno];
}
