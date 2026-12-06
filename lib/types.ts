export type RiskLevel = "높음" | "중간" | "낮음";

export interface ReviewSheet {
  team_code: string;
  one_liner: string;
  problem: string;
  solution: string;
  customer_and_payer: string;
  ask: string;
  stage: { level: string; reason: string };
  evidence: { claim: string; type: string; source_quote: string }[];
  gaps: { item: string; why_it_matters: string }[];
  risks: { risk: string; level: RiskLevel | string; basis: string }[];
  questions: { id: string; question: string; purpose: string }[];
  transcription_issues: { original: string; likely: string }[];
}

export interface Case {
  team_code: string;
  sector: string;
  title: string;
  ask_label: string;
  note: string;
  /** 실제 행사에서 심사위원·청중이 한 질문 (질의응답을 한국어로 정리, 익명화) */
  judge_questions: { id: string; q: string }[];
  /** 이 사이트로 '발표 원문만' 넣어 만든 결과. 아직 실행 전이면 null */
  ai_sheet: ReviewSheet | null;
  /** 심사위원 질문 id → 같은 것을 확인하려는 AI 질문 id (사람이 판정). 못 잡았으면 null */
  matches: Record<string, string | null>;
  /** AI 결과를 사람이 검수하며 고친 내용 */
  review_notes: string[];
}
