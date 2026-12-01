import {
  clampMatchCount,
  createEmptyQuinipolo,
  getPlenoIndex,
  markLastMatchAsPleno,
  resizeQuinipolo,
} from "./plenoMatch";
import { SurveyData } from "../types/quinipolo";

const match = (
  homeTeam: string,
  isGame15 = false
): SurveyData => ({
  gameType: "waterpolo",
  homeTeam,
  awayTeam: "Away",
  date: null,
  isGame15,
});

describe("getPlenoIndex", () => {
  it("uses the isGame15 flag when it is set", () => {
    expect(
      getPlenoIndex([match("a"), match("b", true), match("c")])
    ).toBe(1);
  });

  it("falls back to the last match when nothing is flagged", () => {
    expect(getPlenoIndex([match("a"), match("b"), match("c")])).toBe(2);
    expect(getPlenoIndex([match("only")])).toBe(0);
  });

  it("returns -1 for an empty list", () => {
    expect(getPlenoIndex([])).toBe(-1);
    expect(getPlenoIndex(undefined)).toBe(-1);
  });
});

describe("createEmptyQuinipolo", () => {
  it("defaults to 15 matches with the Pleno on the last slot", () => {
    const matches = createEmptyQuinipolo();
    expect(matches).toHaveLength(15);
    expect(matches.filter((item) => item.isGame15).map((_, i, arr) => arr.length)).toEqual([
      1,
    ]);
    expect(matches[14].isGame15).toBe(true);
    expect(matches.slice(0, 14).every((item) => item.isGame15 === false)).toBe(
      true
    );
  });
});

describe("resizeQuinipolo", () => {
  it("keeps the Pleno last when shrinking a 15-match list to 6", () => {
    const full = createEmptyQuinipolo(15).map((item, index) => ({
      ...item,
      homeTeam: `team-${index + 1}`,
    }));
    const resized = resizeQuinipolo(full, 6);
    expect(resized).toHaveLength(6);
    expect(resized.slice(0, 5).map((item) => item.homeTeam)).toEqual([
      "team-1",
      "team-2",
      "team-3",
      "team-4",
      "team-5",
    ]);
    expect(resized[5].homeTeam).toBe("team-15");
    expect(resized[5].isGame15).toBe(true);
    expect(resized.slice(0, 5).every((item) => !item.isGame15)).toBe(true);
  });

  it("clamps to 1-15", () => {
    expect(clampMatchCount(0)).toBe(1);
    expect(clampMatchCount(20)).toBe(15);
    expect(resizeQuinipolo(createEmptyQuinipolo(6), 0)).toHaveLength(1);
  });
});

describe("markLastMatchAsPleno", () => {
  it("returns the same array when the last match is already the only Pleno", () => {
    const matches = createEmptyQuinipolo(15);
    expect(markLastMatchAsPleno(matches)).toBe(matches);
  });
});
