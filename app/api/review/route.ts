import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { buildPrompt } from "@/lib/prompt";
import type { ReviewSheet } from "@/lib/types";

// Vercel에서 AI 응답을 기다릴 수 있는 최대 시간(초)
export const maxDuration = 120;

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";
const MIN_CHARS = 200;
const MAX_CHARS = 30000;

// 같은 접속자가 너무 자주 누르지 못하게 하는 간단한 제한 (10분에 5번)
// 서버가 여러 대로 나뉘면 완벽하지 않으므로, 비용 상한은 Anthropic 콘솔의 사용 한도로 막는다
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function parseSheet(text: string): ReviewSheet {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("no json");
  const raw = text.slice(start, end + 1);
  let sheet: ReviewSheet;
  try {
    sheet = JSON.parse(raw) as ReviewSheet;
  } catch {
    // AI가 자주 내는 사소한 형식 오류(배열·객체 끝의 쉼표, 코드블록 표시)를 고쳐서 다시 읽는다
    const cleaned = raw.replace(/```(json)?/g, "").replace(/,\s*([}\]])/g, "$1");
    sheet = JSON.parse(cleaned) as ReviewSheet;
  }
  if (!sheet.one_liner || !Array.isArray(sheet.questions)) throw new Error("bad shape");
  return sheet;
}

const fail = (status: number, message: string) => NextResponse.json({ error: message }, { status });

export async function POST(req: Request) {
  let transcript = "";
  try {
    const body = await req.json();
    transcript = typeof body.transcript === "string" ? body.transcript.trim() : "";
  } catch {
    return fail(400, "요청을 읽지 못했습니다.");
  }

  if (transcript.length < MIN_CHARS) return fail(400, `발표 원문이 너무 짧습니다. ${MIN_CHARS}자 이상 넣어주세요.`);
  if (transcript.length > MAX_CHARS) return fail(400, `발표 원문이 너무 깁니다. ${MAX_CHARS.toLocaleString()}자 이하로 줄여주세요.`);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (rateLimited(ip)) return fail(429, "짧은 시간에 요청이 많았습니다. 10분 뒤에 다시 시도해주세요.");

  // 로컬 화면 테스트용: MOCK_REVIEW=1 이면 AI를 부르지 않고 예시 결과를 돌려준다
  if (process.env.MOCK_REVIEW === "1") {
    const mock: ReviewSheet = {
      team_code: "Mock",
      one_liner: "화면 테스트용 예시 결과입니다 (AI를 부르지 않음).",
      problem: "예시", solution: "예시", customer_and_payer: "예시", ask: "예시",
      stage: { level: "Product", reason: "예시" },
      evidence: [{ claim: "예시 근거", type: "traction", source_quote: "example" }],
      gaps: [{ item: "예시 빈 정보", why_it_matters: "예시" }],
      risks: [{ risk: "예시 리스크", level: "중간", basis: "예시" }],
      questions: [{ id: "Q1", question: "예시 질문", purpose: "예시" }],
      transcription_issues: [],
    };
    return NextResponse.json({ sheet: mock, model: "mock" });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return fail(503, "지금은 자동 분석을 쓸 수 없습니다. 아래 '프롬프트 복사' 방식으로 이용해주세요.");
  }

  try {
    const client = new Anthropic();
    // 응답을 검토 시트로 읽지 못하면 한 번 더 시도한다
    let lastDetail: Record<string, unknown> = {};
    for (let attempt = 1; attempt <= 2; attempt++) {
      const response = await client.messages.create({
        model: MODEL,
        max_tokens: 8000,
        messages: [{ role: "user", content: buildPrompt(transcript) }],
      });
      const text = response.content
        .map((block) => (block.type === "text" ? block.text : ""))
        .join("");
      try {
        return NextResponse.json({ sheet: parseSheet(text), model: MODEL });
      } catch (parseErr) {
        console.error(`parse failed (attempt ${attempt}):`, parseErr, response.stop_reason, text.slice(-300));
        lastDetail = { stop_reason: response.stop_reason, chars: text.length, reason: String(parseErr).slice(0, 200) };
      }
    }
    return NextResponse.json(
      { error: "AI 응답을 검토 시트로 바꾸지 못했습니다. 잠시 뒤에 다시 시도해주세요.", detail: lastDetail },
      { status: 502 },
    );
  } catch (err) {
    console.error("review failed:", err);
    if (err instanceof Anthropic.APIError && err.status === 429) {
      return fail(429, "AI 사용량 한도에 도달했습니다. 잠시 뒤에 다시 시도하거나 '프롬프트 복사' 방식을 이용해주세요.");
    }
    if (err instanceof SyntaxError || (err instanceof Error && /json|shape/.test(err.message))) {
      return fail(502, "AI 응답을 검토 시트로 바꾸지 못했습니다. 한 번 더 시도해주세요.");
    }
    return fail(500, "분석 중 문제가 생겼습니다. 잠시 뒤에 다시 시도하거나 '프롬프트 복사' 방식을 이용해주세요.");
  }
}
