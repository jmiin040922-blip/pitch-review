"use client";

import { useEffect, useRef, useState } from "react";
import { buildPrompt } from "@/lib/prompt";
import { SAMPLE_PITCH } from "@/lib/sample";
import type { ReviewSheet } from "@/lib/types";
import SheetView from "./SheetView";

export default function TryIt() {
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [sheet, setSheet] = useState<ReviewSheet | null>(null);
  const [notice, setNotice] = useState("");
  const [manualJson, setManualJson] = useState("");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  async function analyze() {
    setError(""); setNotice(""); setSheet(null);
    if (transcript.trim().length < 200) { setError("발표 원문을 200자 이상 붙여넣어 주세요."); return; }
    setLoading(true); setSeconds(0);
    timer.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "분석 중 문제가 생겼습니다.");
      setSheet(data.sheet);
    } catch (e) {
      setError(e instanceof Error ? e.message : "분석 중 문제가 생겼습니다.");
    } finally {
      setLoading(false);
      if (timer.current) clearInterval(timer.current);
    }
  }

  async function copy(text: string, done: string) {
    try { await navigator.clipboard.writeText(text); setNotice(done); }
    catch { setNotice("자동 복사가 막혔습니다. 브라우저 권한을 확인해주세요."); }
  }

  function renderManual() {
    setError("");
    try {
      const a = manualJson.indexOf("{"), b = manualJson.lastIndexOf("}");
      setSheet(JSON.parse(manualJson.slice(a, b + 1)));
    } catch {
      setError("JSON을 읽지 못했습니다. AI 답변 전체를 그대로 붙여넣었는지 확인해주세요.");
    }
  }

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>발표 받아쓰기를 붙여넣으세요</h3>
      <p className="sub">영어·한국어 모두 됩니다. 결과가 나오기까지 30초~1분 정도 걸립니다.</p>
      <textarea value={transcript} onChange={(e) => setTranscript(e.target.value)} placeholder="피칭 발표를 받아쓴 원문을 붙여넣으세요" />
      <div className="row">
        <button className="btn" onClick={analyze} disabled={loading}>
          {loading ? `분석 중… ${seconds}초` : "검토 시트 만들기"}
        </button>
        <button className="btn ghost" onClick={() => setTranscript(SAMPLE_PITCH)} disabled={loading}>가상 예시 넣기</button>
        <span className="sub">{transcript.length.toLocaleString()}자</span>
      </div>
      {error && (
        <div className="msg err">
          {error}
          <div style={{ marginTop: 6 }}>
            <button className="btn ghost small" onClick={() => copy(buildPrompt(transcript), "프롬프트를 복사했습니다. Claude나 ChatGPT 새 대화에 붙여넣고, 나온 JSON을 아래에 넣어주세요.")}>
              대신 프롬프트 복사하기
            </button>
          </div>
        </div>
      )}
      {notice && <div className="msg">{notice}</div>}

      <details className="manual">
        <summary>AI 결과 JSON을 직접 붙여넣어 보기</summary>
        <textarea value={manualJson} onChange={(e) => setManualJson(e.target.value)} placeholder='{"team_code": "...", ...}' />
        <button className="btn ghost" onClick={renderManual}>검토 시트로 보기</button>
      </details>

      {sheet && (
        <div className="result">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <span className="pill">결과</span>
            <button className="btn ghost small" onClick={() => copy(JSON.stringify(sheet, null, 2), "결과 JSON을 복사했습니다.")}>
              결과 JSON 복사
            </button>
          </div>
          <SheetView sheet={sheet} />
        </div>
      )}
    </div>
  );
}
