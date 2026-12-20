import { VerbFormKey } from "@/types/verb.types";

export interface ConjugationRule {
  groupLabel: string;
  description: string;
  example: string;
  bgClass: string;
  titleColor: string;
}

export interface VerbFormOption {
  key: VerbFormKey;
  label: string;
  jpLabel: string;
  badgeText: string;
  badgeBg: string;
  badgeTextColor: string;
  rules: [ConjugationRule, ConjugationRule, ConjugationRule];
}

export const VERB_FORMS: VerbFormOption[] = [
  {
    key: "masu",
    label: "Thể ます",
    jpLabel: "(ます形)",
    badgeText: "ます",
    badgeBg: "bg-amber-100",
    badgeTextColor: "text-amber-700",
    rules: [
      {
        groupLabel: "NHÓM 1",
        description: "Đổi âm cuối ở hàng う sang hàng い rồi thêm ます",
        example: "かく → かきます",
        bgClass: "bg-orange-50/90 border-orange-100",
        titleColor: "text-orange-700",
      },
      {
        groupLabel: "NHÓM 2",
        description: "Bỏ る ở cuối, thêm ます",
        example: "たべる → たべます",
        bgClass: "bg-emerald-50/90 border-emerald-100",
        titleColor: "text-emerald-700",
      },
      {
        groupLabel: "NHÓM 3",
        description: "Bất quy tắc",
        example: "する → します / くる → きます",
        bgClass: "bg-violet-50/90 border-violet-100",
        titleColor: "text-violet-700",
      },
    ],
  },
  {
    key: "dictionary",
    label: "Thể từ điển",
    jpLabel: "(辞書形)",
    badgeText: "辞",
    badgeBg: "bg-blue-100",
    badgeTextColor: "text-blue-700",
    rules: [
      {
        groupLabel: "NHÓM 1",
        description: "Đổi âm trước ます ở hàng い sang hàng う",
        example: "かきます → かく",
        bgClass: "bg-orange-50/90 border-orange-100",
        titleColor: "text-orange-700",
      },
      {
        groupLabel: "NHÓM 2",
        description: "Bỏ ます, thêm る",
        example: "たべます → たべる",
        bgClass: "bg-emerald-50/90 border-emerald-100",
        titleColor: "text-emerald-700",
      },
      {
        groupLabel: "NHÓM 3",
        description: "Bất quy tắc",
        example: "します → する / きます → くる",
        bgClass: "bg-violet-50/90 border-violet-100",
        titleColor: "text-violet-700",
      },
    ],
  },
  {
    key: "nai",
    label: "Thể ない",
    jpLabel: "(ない形)",
    badgeText: "ない",
    badgeBg: "bg-rose-100",
    badgeTextColor: "text-rose-700",
    rules: [
      {
        groupLabel: "NHÓM 1",
        description:
          "Đổi âm cuối ở hàng い sang hàng あ rồi thêm ない (い → わ)",
        example: "かきます → かかない",
        bgClass: "bg-orange-50/90 border-orange-100",
        titleColor: "text-orange-700",
      },
      {
        groupLabel: "NHÓM 2",
        description: "Bỏ ます, thêm ない",
        example: "たべます → たべない",
        bgClass: "bg-emerald-50/90 border-emerald-100",
        titleColor: "text-emerald-700",
      },
      {
        groupLabel: "NHÓM 3",
        description: "Bất quy tắc",
        example: "します → しない / きます → こない",
        bgClass: "bg-violet-50/90 border-violet-100",
        titleColor: "text-violet-700",
      },
    ],
  },
  {
    key: "te",
    label: "Thể て",
    jpLabel: "(て形)",
    badgeText: "て",
    badgeBg: "bg-sky-100",
    badgeTextColor: "text-sky-700",
    rules: [
      {
        groupLabel: "NHÓM 1",
        description:
          "い, ち, り → って | み, び, に → んで | き → いて | ぎ → いで | し → して",
        example: "かきます → かいて (※ いきます → いって)",
        bgClass: "bg-orange-50/90 border-orange-100",
        titleColor: "text-orange-700",
      },
      {
        groupLabel: "NHÓM 2",
        description: "Bỏ ます, thêm て",
        example: "たべます → たべて",
        bgClass: "bg-emerald-50/90 border-emerald-100",
        titleColor: "text-emerald-700",
      },
      {
        groupLabel: "NHÓM 3",
        description: "Bất quy tắc",
        example: "します → して / きます → きて",
        bgClass: "bg-violet-50/90 border-violet-100",
        titleColor: "text-violet-700",
      },
    ],
  },
  {
    key: "ta",
    label: "Thể た",
    jpLabel: "(た形)",
    badgeText: "た",
    badgeBg: "bg-purple-100",
    badgeTextColor: "text-purple-700",
    rules: [
      {
        groupLabel: "NHÓM 1",
        description: "Chia giống thể て rồi đổi て → た, で → だ",
        example: "かきます → かいた / のみます → のんだ",
        bgClass: "bg-orange-50/90 border-orange-100",
        titleColor: "text-orange-700",
      },
      {
        groupLabel: "NHÓM 2",
        description: "Bỏ ます, thêm た",
        example: "たべます → たべた",
        bgClass: "bg-emerald-50/90 border-emerald-100",
        titleColor: "text-emerald-700",
      },
      {
        groupLabel: "NHÓM 3",
        description: "Bất quy tắc",
        example: "します → した / きます → きた",
        bgClass: "bg-violet-50/90 border-violet-100",
        titleColor: "text-violet-700",
      },
    ],
  },
  {
    key: "potential",
    label: "Thể khả năng",
    jpLabel: "(可能形)",
    badgeText: "可",
    badgeBg: "bg-emerald-100",
    badgeTextColor: "text-emerald-700",
    rules: [
      {
        groupLabel: "NHÓM 1",
        description: "Đổi âm cuối ở hàng い sang hàng え rồi thêm る",
        example: "かきます → かける",
        bgClass: "bg-orange-50/90 border-orange-100",
        titleColor: "text-orange-700",
      },
      {
        groupLabel: "NHÓM 2",
        description: "Bỏ ます, thêm られる",
        example: "たべます → たべられる",
        bgClass: "bg-emerald-50/90 border-emerald-100",
        titleColor: "text-emerald-700",
      },
      {
        groupLabel: "NHÓM 3",
        description: "Bất quy tắc",
        example: "します → できる / きます → こられる",
        bgClass: "bg-violet-50/90 border-violet-100",
        titleColor: "text-violet-700",
      },
    ],
  },
  {
    key: "volitional",
    label: "Thể ý chí",
    jpLabel: "(意向形)",
    badgeText: "意",
    badgeBg: "bg-teal-100",
    badgeTextColor: "text-teal-700",
    rules: [
      {
        groupLabel: "NHÓM 1",
        description: "Đổi âm cuối ở hàng い sang hàng お rồi thêm う",
        example: "かきます → かこう",
        bgClass: "bg-orange-50/90 border-orange-100",
        titleColor: "text-orange-700",
      },
      {
        groupLabel: "NHÓM 2",
        description: "Bỏ ます, thêm よう",
        example: "たべます → たべよう",
        bgClass: "bg-emerald-50/90 border-emerald-100",
        titleColor: "text-emerald-700",
      },
      {
        groupLabel: "NHÓM 3",
        description: "Bất quy tắc",
        example: "します → しよう / きます → こよう",
        bgClass: "bg-violet-50/90 border-violet-100",
        titleColor: "text-violet-700",
      },
    ],
  },
  {
    key: "imperative",
    label: "Thể mệnh lệnh",
    jpLabel: "(命令形)",
    badgeText: "命",
    badgeBg: "bg-amber-100",
    badgeTextColor: "text-amber-700",
    rules: [
      {
        groupLabel: "NHÓM 1",
        description: "Đổi âm cuối ở hàng い sang hàng え",
        example: "かきます → かけ",
        bgClass: "bg-orange-50/90 border-orange-100",
        titleColor: "text-orange-700",
      },
      {
        groupLabel: "NHÓM 2",
        description: "Bỏ ます, thêm ろ",
        example: "たべます → たべろ",
        bgClass: "bg-emerald-50/90 border-emerald-100",
        titleColor: "text-emerald-700",
      },
      {
        groupLabel: "NHÓM 3",
        description: "Bất quy tắc",
        example: "します → しろ / きます → こい",
        bgClass: "bg-violet-50/90 border-violet-100",
        titleColor: "text-violet-700",
      },
    ],
  },
  {
    key: "prohibitive",
    label: "Thể cấm chỉ",
    jpLabel: "(禁止形)",
    badgeText: "禁",
    badgeBg: "bg-rose-100",
    badgeTextColor: "text-rose-700",
    rules: [
      {
        groupLabel: "NHÓM 1",
        description: "Thể từ điển + な",
        example: "かく → かくな",
        bgClass: "bg-orange-50/90 border-orange-100",
        titleColor: "text-orange-700",
      },
      {
        groupLabel: "NHÓM 2",
        description: "Thể từ điển + な",
        example: "たべる → たべるな",
        bgClass: "bg-emerald-50/90 border-emerald-100",
        titleColor: "text-emerald-700",
      },
      {
        groupLabel: "NHÓM 3",
        description: "Thể từ điển + な",
        example: "する → するな / くる → くるな",
        bgClass: "bg-violet-50/90 border-violet-100",
        titleColor: "text-violet-700",
      },
    ],
  },
  {
    key: "conditional",
    label: "Thể ば",
    jpLabel: "(ば形)",
    badgeText: "ば",
    badgeBg: "bg-blue-100",
    badgeTextColor: "text-blue-700",
    rules: [
      {
        groupLabel: "NHÓM 1",
        description: "Đổi âm cuối ở hàng い sang hàng え rồi thêm ば",
        example: "かきます → かけば",
        bgClass: "bg-orange-50/90 border-orange-100",
        titleColor: "text-orange-700",
      },
      {
        groupLabel: "NHÓM 2",
        description: "Bỏ ます, thêm れば",
        example: "たべます → たべれば",
        bgClass: "bg-emerald-50/90 border-emerald-100",
        titleColor: "text-emerald-700",
      },
      {
        groupLabel: "NHÓM 3",
        description: "Bất quy tắc",
        example: "します → すれば / きます → くれば",
        bgClass: "bg-violet-50/90 border-violet-100",
        titleColor: "text-violet-700",
      },
    ],
  },
  {
    key: "passive",
    label: "Thể bị động",
    jpLabel: "(受身形)",
    badgeText: "受",
    badgeBg: "bg-purple-100",
    badgeTextColor: "text-purple-700",
    rules: [
      {
        groupLabel: "NHÓM 1",
        description: "Đổi âm cuối ở hàng い sang hàng あ rồi thêm れる",
        example: "かきます → かかれる",
        bgClass: "bg-orange-50/90 border-orange-100",
        titleColor: "text-orange-700",
      },
      {
        groupLabel: "NHÓM 2",
        description: "Bỏ ます, thêm られる",
        example: "たべます → たべられる",
        bgClass: "bg-emerald-50/90 border-emerald-100",
        titleColor: "text-emerald-700",
      },
      {
        groupLabel: "NHÓM 3",
        description: "Bất quy tắc",
        example: "します → される / きます → こられる",
        bgClass: "bg-violet-50/90 border-violet-100",
        titleColor: "text-violet-700",
      },
    ],
  },
  {
    key: "causative",
    label: "Thể sai khiến",
    jpLabel: "(使役形)",
    badgeText: "使",
    badgeBg: "bg-emerald-100",
    badgeTextColor: "text-emerald-700",
    rules: [
      {
        groupLabel: "NHÓM 1",
        description: "Đổi âm cuối ở hàng い sang hàng あ rồi thêm せる",
        example: "かきます → かかせる",
        bgClass: "bg-orange-50/90 border-orange-100",
        titleColor: "text-orange-700",
      },
      {
        groupLabel: "NHÓM 2",
        description: "Bỏ ます, thêm させる",
        example: "たべます → たべさせる",
        bgClass: "bg-emerald-50/90 border-emerald-100",
        titleColor: "text-emerald-700",
      },
      {
        groupLabel: "NHÓM 3",
        description: "Bất quy tắc",
        example: "します → させる / きます → こさせる",
        bgClass: "bg-violet-50/90 border-violet-100",
        titleColor: "text-violet-700",
      },
    ],
  },
  {
    key: "causativePassive",
    label: "Sai khiến bị động",
    jpLabel: "(使役受身形)",
    badgeText: "使受",
    badgeBg: "bg-pink-100",
    badgeTextColor: "text-pink-700",
    rules: [
      {
        groupLabel: "NHÓM 1",
        description: "Đổi hàng い sang hàng あ + せられる (rút gọn: される)",
        example: "かきます → かかせられる (かかされる)",
        bgClass: "bg-orange-50/90 border-orange-100",
        titleColor: "text-orange-700",
      },
      {
        groupLabel: "NHÓM 2",
        description: "Bỏ ます, thêm させられる",
        example: "たべます → たべさせられる",
        bgClass: "bg-emerald-50/90 border-emerald-100",
        titleColor: "text-emerald-700",
      },
      {
        groupLabel: "NHÓM 3",
        description: "Bất quy tắc",
        example: "します → させられる / きます → こさせられる",
        bgClass: "bg-violet-50/90 border-violet-100",
        titleColor: "text-violet-700",
      },
    ],
  },
];
