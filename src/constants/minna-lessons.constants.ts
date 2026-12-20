import { MinnaLessonMeta, VocabItem } from "@/types/vocab.types";

const LESSON_TITLES: Record<number, string> = {
  1: "Giới thiệu bản thân",
  2: "Đồ vật xung quanh",
  3: "Địa điểm & nơi chốn",
  4: "Thời gian & sinh hoạt",
  5: "Phương tiện & đi lại",
  6: "Ăn uống & hành động",
  7: "Cho và nhận",
  8: "Tính từ cơ bản",
  9: "Sở thích & năng lực",
  10: "Tồn tại & vị trí",
  11: "Số đếm & thời lượng",
  12: "Quá khứ & so sánh",
  13: "Mong muốn & mục đích",
  14: "Thể て & yêu cầu",
  15: "Cho phép & cấm đoán",
  16: "Nối câu & thứ tự",
  17: "Thể ない & nghĩa vụ",
  18: "Thể từ điển & khả năng",
  19: "Thể た & kinh nghiệm",
  20: "Thể thông thường",
  21: "Ý kiến & trích dẫn",
  22: "Bổ nghĩa danh từ",
  23: "Mệnh đề thời gian とき",
  24: "Cho nhận hành động",
  25: "Điều kiện ～たら",
};

export const MINNA_LESSONS: MinnaLessonMeta[] = Array.from(
  { length: 50 },
  (_, i) => {
    const lesson = i + 1;
    return {
      lesson,
      level: lesson <= 25 ? "N5" : "N4",
      title: LESSON_TITLES[lesson] || `Bài ${lesson} (N4)`,
      totalWords: lesson === 1 ? 10 : 35 + (lesson % 15),
      learnedCount: 0,
    };
  },
);

export const SAMPLE_VOCAB_BY_LESSON: Record<number, VocabItem[]> = {
  1: [
    {
      id: 1,
      lesson: 1,
      hiragana: "わたし",
      kanji: "私",
      romaji: "watashi",
      meaning: "tôi",
    },
    {
      id: 2,
      lesson: 1,
      hiragana: "あなた",
      kanji: "貴方",
      romaji: "anata",
      meaning: "bạn",
    },
    {
      id: 3,
      lesson: 1,
      hiragana: "あのひと",
      kanji: "あの人",
      romaji: "ano hito",
      meaning: "người kia, người đó",
    },
    {
      id: 4,
      lesson: 1,
      hiragana: "せんせい",
      kanji: "先生",
      romaji: "sensei",
      meaning: "thầy / cô",
    },
    {
      id: 5,
      lesson: 1,
      hiragana: "きょうし",
      kanji: "教師",
      romaji: "kyoushi",
      meaning: "giáo viên",
    },
    {
      id: 6,
      lesson: 1,
      hiragana: "がくせい",
      kanji: "学生",
      romaji: "gakusei",
      meaning: "học sinh, sinh viên",
    },
    {
      id: 7,
      lesson: 1,
      hiragana: "かいしゃいん",
      kanji: "会社員",
      romaji: "kaishain",
      meaning: "nhân viên công ty",
    },
    {
      id: 8,
      lesson: 1,
      hiragana: "いしゃ",
      kanji: "医者",
      romaji: "isha",
      meaning: "bác sĩ",
    },
    {
      id: 9,
      lesson: 1,
      hiragana: "だいがく",
      kanji: "大学",
      romaji: "daigaku",
      meaning: "đại học",
    },
    {
      id: 10,
      lesson: 1,
      hiragana: "びょういん",
      kanji: "病院",
      romaji: "byouin",
      meaning: "bệnh viện",
    },
  ],
};
