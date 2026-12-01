import { createInitialAnswers } from "../constants";
import { findMissingAnswers } from "./validationUtils";
import { prepareAnswersForSubmission } from "./answerUtils";
import { calculateQuinipoloScore } from "../ScoreSummary";
import { AnswersType } from "../types";

function filled(count: number, plenoGoals = true): AnswersType[] {
  return createInitialAnswers(count).map((answer, index) => {
    const isPleno = answer.isGame15;
    return {
      ...answer,
      chosenWinner: isPleno ? "Home" : index % 2 === 0 ? "Home" : "empat",
      ...(isPleno && plenoGoals
        ? { goalsHomeTeam: "-", goalsAwayTeam: "11/12" }
        : {}),
    };
  });
}

describe("createInitialAnswers", () => {
  it("keeps the 15-match slip identical: Pleno only on match 15", () => {
    const answers = createInitialAnswers();
    expect(answers).toHaveLength(15);
    expect(answers[0]).toEqual({
      matchNumber: 1,
      chosenWinner: "",
      isGame15: false,
      goalsHomeTeam: "",
      goalsAwayTeam: "",
    });
    expect(answers[13].isGame15).toBe(false);
    expect(answers[14]).toEqual({
      matchNumber: 15,
      chosenWinner: "",
      isGame15: true,
      goalsHomeTeam: "",
      goalsAwayTeam: "",
      goalsHomeTeamExact: "",
      goalsAwayTeamExact: "",
    });
    expect(answers[0]).not.toHaveProperty("goalsHomeTeamExact");
  });

  it("sizes a 6-match slip and flags the last match as the Pleno", () => {
    const answers = createInitialAnswers(6);
    expect(answers.map((answer) => answer.matchNumber)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(answers.map((answer) => answer.isGame15)).toEqual([
      false,
      false,
      false,
      false,
      false,
      true,
    ]);
  });
});

describe("findMissingAnswers", () => {
  it("still requires every one of 15 answers, with goal bands only on the Pleno", () => {
    expect(findMissingAnswers(createInitialAnswers())).toEqual(
      Array.from({ length: 15 }, (_, index) => index)
    );

    const ready = filled(15);
    expect(findMissingAnswers(ready)).toEqual([]);

    const plenoWithoutGoals = filled(15, false);
    expect(findMissingAnswers(plenoWithoutGoals)).toEqual([14]);
  });

  it("only checks the matches that exist on a shorter quinipolo", () => {
    expect(findMissingAnswers(createInitialAnswers(6))).toEqual([0, 1, 2, 3, 4, 5]);
    expect(findMissingAnswers(filled(6))).toEqual([]);
    expect(findMissingAnswers(filled(6, false))).toEqual([5]);
  });

  it("uses the isGame15 flag when the Pleno is not last", () => {
    const answers = createInitialAnswers(4, 1).map((answer) => ({
      ...answer,
      chosenWinner: "Home",
      ...(answer.isGame15 ? {} : {}),
    }));
    expect(findMissingAnswers(answers)).toEqual([1]);
  });
});

describe("prepareAnswersForSubmission", () => {
  it("keeps a 15-match payload on matchNumbers 1-15 with bands only on 15", () => {
    const payload = prepareAnswersForSubmission(filled(15));
    expect(payload).toHaveLength(15);
    expect(payload.map((answer) => answer.matchNumber)).toEqual(
      Array.from({ length: 15 }, (_, index) => index + 1)
    );
    expect(payload[13]).toEqual({ matchNumber: 14, chosenWinner: "empat" });
    expect(payload[14]).toMatchObject({
      matchNumber: 15,
      chosenWinner: "Home",
      goalsHomeTeam: "-",
      goalsAwayTeam: "11/12",
    });
    expect(payload[14]).not.toHaveProperty("isGame15");
  });

  it("uses matchNumber 6 for the Pleno of a 6-match quinipolo", () => {
    const payload = prepareAnswersForSubmission(filled(6));
    expect(payload.map((answer) => answer.matchNumber)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(payload[4]).toEqual({ matchNumber: 5, chosenWinner: "Home" });
    expect(payload[5]).toEqual({
      matchNumber: 6,
      chosenWinner: "Home",
      goalsHomeTeam: "-",
      goalsAwayTeam: "11/12",
    });
    expect(payload.every((answer) => answer.chosenWinner !== "")).toBe(true);
  });
});

describe("calculateQuinipoloScore", () => {
  it("scores a complete 15-match quinipolo out of 15", () => {
    const answers = filled(15);
    const correct = answers.map((answer) => ({ ...answer }));
    expect(calculateQuinipoloScore(answers, correct)).toEqual({
      correctCount: 15,
      game15Correct: true,
      total: 15,
    });
  });

  it("scores a 6-match quinipolo out of 6 and treats the last match as the Pleno", () => {
    const answers = filled(6);
    const correct = answers.map((answer) => ({ ...answer, isGame15: false }));
    expect(calculateQuinipoloScore(answers, correct)).toEqual({
      correctCount: 6,
      game15Correct: true,
      total: 6,
    });

    const wrongBands = answers.map((answer, index) =>
      index === 5 ? { ...answer, goalsHomeTeam: "+" } : answer
    );
    expect(calculateQuinipoloScore(wrongBands, correct).correctCount).toBe(5);
    expect(calculateQuinipoloScore(wrongBands, correct).game15Correct).toBe(false);
  });
});
