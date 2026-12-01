import React from "react";
import { Paper, Typography, Box } from "@mui/material";
import { useTranslation } from "react-i18next";
import { CorrectAnswer } from "../../types/quinipolo";
import { getPlenoIndex } from "../../utils/plenoMatch";

interface ScoreSummaryProps {
  userAnswers: CorrectAnswer[];
  correctAnswers: CorrectAnswer[];
  hasBeenCorrected: boolean;
}

function answerAt(list: CorrectAnswer[] | undefined, index: number) {
  if (!list?.length) return undefined;
  const direct = list[index];
  if (
    direct &&
    (direct.matchNumber == null || direct.matchNumber === index + 1)
  ) {
    return direct;
  }
  return list.find((item) => item.matchNumber === index + 1) ?? direct;
}

export function calculateQuinipoloScore(
  userAnswers: CorrectAnswer[],
  correctAnswers: CorrectAnswer[]
): { correctCount: number; game15Correct: boolean; total: number } {
  const total = correctAnswers.length;
  let plenoIndex = correctAnswers.findIndex((answer) => answer.isGame15);
  if (plenoIndex < 0 && userAnswers.length === total) {
    plenoIndex = userAnswers.findIndex((answer) => answer.isGame15);
  }
  if (plenoIndex < 0) plenoIndex = getPlenoIndex(correctAnswers);

  let correctCount = 0;
  let game15Correct = false;

  for (let i = 0; i < total; i++) {
    const correctAnswer = answerAt(correctAnswers, i);
    const userAnswer = answerAt(userAnswers, i);

    if (i === plenoIndex) {
      if (userAnswer && correctAnswer) {
        if (correctAnswer.cancelled === true) {
          game15Correct = true;
          correctCount++;
        } else {
          const userWinner = userAnswer.chosenWinner;
          const correctWinner =
            correctAnswer.chosenWinner?.split("__")[0] || "";
          const userHomeGoals = userAnswer.goalsHomeTeam;
          const userAwayGoals = userAnswer.goalsAwayTeam;
          const correctHomeGoals =
            correctAnswer.goalsHomeTeam?.split("__")[0] || "";
          const correctAwayGoals =
            correctAnswer.goalsAwayTeam?.split("__")[0] || "";

          const winnerCorrect = userWinner === correctWinner;
          const homeGoalsCorrect = userHomeGoals === correctHomeGoals;
          const awayGoalsCorrect = userAwayGoals === correctAwayGoals;

          game15Correct =
            winnerCorrect && homeGoalsCorrect && awayGoalsCorrect;

          if (game15Correct) {
            correctCount++;
          }
        }
      }
      continue;
    }

    if (correctAnswer?.cancelled === true) {
      correctCount++;
      continue;
    }

    const chosen = userAnswer?.chosenWinner;
    const correctWinner = correctAnswer?.chosenWinner?.split("__")[0] || "";

    if (chosen === correctWinner) {
      correctCount++;
    }
  }

  return { correctCount, game15Correct, total };
}

const ScoreSummary: React.FC<ScoreSummaryProps> = ({
  userAnswers,
  correctAnswers,
  hasBeenCorrected,
}) => {
  const { t } = useTranslation();

  if (!hasBeenCorrected || !correctAnswers || correctAnswers.length === 0) {
    return null;
  }

  const { correctCount, game15Correct, total } = calculateQuinipoloScore(
    userAnswers,
    correctAnswers
  );

  return (
    <Paper
      elevation={2}
      className="gradient-primary"
      sx={{
        p: 2,
        mb: 2,
        textAlign: "center",
        borderRadius: 4,
        color: "white",
        border: "2px solid white",
      }}
    >
      <Typography
        variant="h5"
        component="h2"
        sx={{ fontWeight: "bold", color: "white" }}
      >
        {t("score")}: {correctCount}/{total}
      </Typography>

      {game15Correct && (
        <Box sx={{ mt: 1 }}>
          <Typography
            variant="body2"
            sx={{ fontWeight: "bold", color: "white" }}
          >
            🎯 {t("game15FullyCorrect")}
          </Typography>
        </Box>
      )}
    </Paper>
  );
};

export default ScoreSummary;
