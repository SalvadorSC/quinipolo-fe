import { useState, useEffect } from "react";
import { apiGet } from "../../../utils/apiUtils";
import { QuinipoloType } from "../../../types/quinipolo";
import { AnswersType } from "../types";
import { mapCorrectAnswersToInitial } from "../utils/answerUtils";
import { createInitialAnswers } from "../constants";
import { getPlenoIndex } from "../../../utils/plenoMatch";
import { SurveyData } from "../../../types/quinipolo";
import { useFeedback } from "../../../Context/FeedbackContext/FeedbackContext";
import { useTranslation } from "react-i18next";
import { useUser } from "../../../Context/UserContext/UserContext";

export const useQuinipoloData = (
  editCorrectionModeOn: boolean,
  seeUserAnswersModeOn: boolean,
  correctingModeOn: boolean
) => {
  const { setFeedback } = useFeedback();
  const { t } = useTranslation();
  const user = useUser();
  const [loading, setLoading] = useState<boolean>(false);
  const [quinipolo, setQuinipolo] = useState<QuinipoloType>({
    id: "",
    league_id: "",
    league_name: "",
    quinipolo: [],
    end_date: "",
    has_been_corrected: false,
    creation_date: "",
    is_deleted: false,
    participants_who_answered: [],
    correct_answers: [],
  });
  const [answers, setAnswers] = useState<AnswersType[]>(createInitialAnswers());

  const answersForMatches = (
    matches: SurveyData[] | undefined,
    source?: AnswersType[]
  ): AnswersType[] => {
    const count = matches?.length ?? 0;
    const template = createInitialAnswers(
      count > 0 ? count : 15,
      count > 0 ? getPlenoIndex(matches) : undefined
    );
    if (source && source.length > 0 && count > 0) {
      return mapCorrectAnswersToInitial(source, template);
    }
    return template;
  };

  const fetchData = async () => {
    try {
      const queryParams = new URLSearchParams(window.location.search);
      const id = queryParams.get("id");
      let response: any;

      if (!id) {
        console.error("ID is missing in the query string");
        setLoading(false);
        return;
      }

      if (editCorrectionModeOn || correctingModeOn) {
        response = await apiGet<QuinipoloType>(
          `/api/quinipolos/quinipolo/${id}/correction-see`
        );

        setAnswers(
          answersForMatches(
            response.quinipolo,
            editCorrectionModeOn ? response.correct_answers : undefined
          )
        );
      } else if (seeUserAnswersModeOn) {
        // will show a quinipolo with the user's answers
        response = await apiGet<{
          quinipolo: QuinipoloType;
          answers: AnswersType[];
        }>(`/api/quinipolos/quinipolo/${id}/answers-see`);
        if (response.answers && response.answers.length === 0) {
          setFeedback({
            message: t("no-answer-available"),
            severity: "error",
            open: true,
          });
        }

        const seenMatches = response.quinipolo?.quinipolo;
        const seenAnswers = response.answers;
        if (
          seenMatches?.length &&
          seenAnswers?.length === seenMatches.length
        ) {
          const plenoIndex = getPlenoIndex(seenMatches);
          setAnswers(
            seenAnswers.map((answer: AnswersType, index: number) => ({
              ...answer,
              matchNumber: answer.matchNumber || index + 1,
              isGame15: index === plenoIndex,
            }))
          );
        } else {
          setAnswers(answersForMatches(seenMatches, seenAnswers));
        }
        setQuinipolo(response.quinipolo);
        setLoading(false);
        return;
      } else {
        // includes view-only mode case
        response = await apiGet<QuinipoloType>(
          `/api/quinipolos/quinipolo/${id}`
        );
      }
      setLoading(false);
      if (!editCorrectionModeOn && !correctingModeOn) {
        setAnswers(answersForMatches(response.quinipolo));
      }
      setQuinipolo(response);
    } catch (error: any) {
      console.error("Error fetching data:", error);
      setLoading(false);
      setFeedback({
        message: error.message,
        severity: "error",
        open: true,
      });
    }
  };

  useEffect(() => {
    // Only fetch data if user is authenticated
    if (user.userData.isAuthenticated) {
      setLoading(true);
      fetchData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.userData.isAuthenticated]);

  return {
    loading,
    quinipolo,
    answers,
    setAnswers,
  };
};
