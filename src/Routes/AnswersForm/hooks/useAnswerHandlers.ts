import { AnswersType } from "../types";
import { getPlenoIndex } from "../../../utils/plenoMatch";

export const useAnswerHandlers = (
  answers: AnswersType[],
  setAnswers: React.Dispatch<React.SetStateAction<AnswersType[]>>,
  seeUserAnswersModeOn: boolean,
  viewOnlyModeOn: boolean,
  setMissingAnswerIndices: React.Dispatch<React.SetStateAction<number[]>>
) => {
  const handleChange = (
    event: React.MouseEvent<HTMLElement>,
    newValue: string
  ) => {
    if (newValue === null || seeUserAnswersModeOn || viewOnlyModeOn) return;

    const index = parseInt(newValue.split("__")[1]);
    const plenoIndex = getPlenoIndex(answers);
    if (index !== plenoIndex) {
      setMissingAnswerIndices((prev) => prev.filter((i) => i !== index));
    } else {
      const pleno = answers[plenoIndex];
      const bothGoalsSelected = !!(
        pleno?.goalsHomeTeam && pleno?.goalsAwayTeam
      );
      if (bothGoalsSelected) {
        setMissingAnswerIndices((prev) => prev.filter((i) => i !== plenoIndex));
      }
    }

    setAnswers((prevAnswers) => {
      const parts = newValue.split("__");
      const teamName = parts[0];
      const index = parseInt(parts[1]);
      const updatedData = [...prevAnswers];
      const isEmpat = teamName === "empat";
      const currentPlenoIndex = getPlenoIndex(updatedData);
      updatedData[index] = {
        ...updatedData[index],
        matchNumber: index + 1,
        chosenWinner: teamName,
        ...(!isEmpat && index !== currentPlenoIndex
          ? { regularGoalsHomeTeam: "", regularGoalsAwayTeam: "" }
          : {}),
      };
      return updatedData;
    });
  };

  const handleGame15Change = (
    event: React.MouseEvent<HTMLElement>,
    newValue: string
  ) => {
    if (newValue === null || seeUserAnswersModeOn || viewOnlyModeOn) return;

    setAnswers((prevAnswers) => {
      const parts = newValue.split("__");
      const goalValue = parts[0];
      const team = parts[1];
      const updatedData = [...prevAnswers];
      const plenoIndex = getPlenoIndex(updatedData);
      if (plenoIndex < 0) return prevAnswers;
      if (team === "home") {
        updatedData[plenoIndex] = {
          ...updatedData[plenoIndex],
          matchNumber: plenoIndex + 1,
          goalsHomeTeam: goalValue,
        };
      } else {
        updatedData[plenoIndex] = {
          ...updatedData[plenoIndex],
          matchNumber: plenoIndex + 1,
          goalsAwayTeam: goalValue,
        };
      }

      // Only clear the missing mark for the Pleno when BOTH goals are set
      const bothGoalsSelected = !!(
        updatedData[plenoIndex].goalsHomeTeam &&
        updatedData[plenoIndex].goalsAwayTeam
      );
      if (bothGoalsSelected) {
        setMissingAnswerIndices((prev) => prev.filter((i) => i !== plenoIndex));
      }
      return updatedData;
    });
  };

  const handleGoalsChange = (
    matchIndex: number,
    teamType: "home" | "away" | "regularHome" | "regularAway",
    value: string
  ) => {
    if (seeUserAnswersModeOn || viewOnlyModeOn) return;
    const num = value.replace(/\D/g, "");
    if (num.length > 2) return;
    setAnswers((prev) => {
      const updated = [...prev];
      const plenoIndex = getPlenoIndex(updated);
      let key: string;
      if (teamType === "regularHome" || teamType === "regularAway") {
        key = teamType === "regularHome" ? "regularGoalsHomeTeam" : "regularGoalsAwayTeam";
      } else {
        key =
          matchIndex === plenoIndex
            ? teamType === "home"
              ? "goalsHomeTeamExact"
              : "goalsAwayTeamExact"
            : teamType === "home"
              ? "goalsHomeTeam"
              : "goalsAwayTeam";
      }
      updated[matchIndex] = {
        ...updated[matchIndex],
        matchNumber: matchIndex + 1,
        [key]: num || "",
      };
      return updated;
    });
  };

  const handleNoPenaltiesChange = (matchIndex: number, noPenalties: boolean) => {
    if (seeUserAnswersModeOn || viewOnlyModeOn) return;
    setAnswers((prev) => {
      const updated = [...prev];
      updated[matchIndex] = {
        ...updated[matchIndex],
        noPenalties,
        ...(noPenalties ? { regularGoalsHomeTeam: "", regularGoalsAwayTeam: "" } : {}),
      };
      return updated;
    });
  };

  const handleCancelMatch = (matchIndex: number) => {
    if (seeUserAnswersModeOn || viewOnlyModeOn) return;

    setAnswers((prevAnswers) => {
      const updatedData = [...prevAnswers];
      const currentAnswer = updatedData[matchIndex];

      if (currentAnswer.cancelled) {
        // Uncancel: restore the match
        updatedData[matchIndex] = {
          ...currentAnswer,
          cancelled: false,
        };
      } else {
        updatedData[matchIndex] = {
          ...currentAnswer,
          cancelled: true,
          chosenWinner: "",
          goalsHomeTeam: "",
          goalsAwayTeam: "",
          regularGoalsHomeTeam: "",
          regularGoalsAwayTeam: "",
        };
      }

      // Remove from missing indices when cancelled
      if (updatedData[matchIndex].cancelled) {
        setMissingAnswerIndices((prev) => prev.filter((i) => i !== matchIndex));
      }

      return updatedData;
    });
  };

  return {
    handleChange,
    handleGame15Change,
    handleGoalsChange,
    handleNoPenaltiesChange,
    handleCancelMatch,
  };
};
