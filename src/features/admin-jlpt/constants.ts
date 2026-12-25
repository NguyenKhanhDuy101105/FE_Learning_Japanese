import type { JlptLevel } from "@/types/jlpt.types";

export const JLPT_LEVELS: JlptLevel[] = ["N5", "N4", "N3", "N2", "N1"];

export const SAMPLE_N5_IMPORT_JSON = JSON.stringify(
  {
    replaceExisting: true,
    mondais: [
      {
        sectionKey: "vocab",
        mondaiCode: "kanji_reading",
        title: "Mondai 1 - Cách đọc Kanji",
        instruction:
          "ことばの よみかたとして もっとも よいものを 1つ えらんで ください。",
        orderIndex: 1,
        stimuli: [],
        questions: [
          {
            questionNumber: 1,
            prompt: "この 日本語 の 本は おもしろいです。",
            option1: "にほんご",
            option2: "にっぽんご",
            option3: "にほんこ",
            option4: "にほご",
            correctIndex: 0,
            points: 1,
            explanation: "日本語 đọc là にほんご.",
          },
        ],
      },
    ],
  },
  null,
  2,
);
