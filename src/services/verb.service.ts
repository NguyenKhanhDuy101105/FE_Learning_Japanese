import { PracticeFilterParams, VerbQuestion } from "@/types/verb.types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export async function fetchPracticeVerbs(
  params: PracticeFilterParams,
): Promise<VerbQuestion[]> {
  const query = new URLSearchParams({
    sourceForm: params.sourceForm,
    targetForm: params.targetForm,
    group: params.group,
    level: params.level,
    limit: String(params.limit ?? 10),
  });

  const res = await fetch(`${API_BASE_URL}/verbs/practice?${query.toString()}`);
  if (!res.ok) {
    throw new Error("Không thể tải danh sách động từ");
  }

  const json = await res.json();
  return json.success ? json.data : [];
}
