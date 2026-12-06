"use client";

import { useState } from "react";
import type { Case } from "@/lib/types";
import SheetView from "./SheetView";

export default function Cases({ cases }: { cases: Case[] }) {
  const [active, setActive] = useState(0);
  const c = cases[active];
  const s = c.ai_sheet;
  const matched = new Set(Object.values(c.matches).filter((v): v is string => Boolean(v)));
  const aiQuestion = (id: string | null | undefined) => (id && s ? s.questions.find((q) => q.id === id) : undefined);

  return (
    <>
      <div className="tabs" role="tablist">
        {cases.map((item, i) => (
          <button key={item.team_code} className="tab" role="tab" aria-selected={i === active} onClick={() => setActive(i)}>
            {item.team_code} · {item.sector}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="meta">
          <span className="pill">{c.sector}</span>
          <span className="pill grey">요청 {c.ask_label}</span>
          {c.note && <span className="pill grey">{c.note}</span>}
        </div>
        <div className="card-title">{c.team_code} · {c.title}</div>

        {s ? (
          <SheetView sheet={s} matched={matched} />
        ) : (
          <div className="pending">
            <b>AI 분석 결과를 아직 넣지 않았습니다.</b>
            <br />
            아래 &lsquo;직접 써보기&rsquo;에 이 팀의 발표 원문을 넣어 실행한 뒤, 결과 JSON을 lib/cases.ts의 ai_sheet에 붙여넣으세요.
          </div>
        )}

        <h3>실제 심사위원 질문과 비교</h3>
        <table>
          <thead>
            <tr>
              <th style={{ width: "45%" }}>심사위원이 실제로 한 질문</th>
              <th>AI가 미리 뽑은 질문</th>
              <th style={{ width: 70 }}>판정</th>
            </tr>
          </thead>
          <tbody>
            {c.judge_questions.map((j) => {
              const q = aiQuestion(c.matches[j.id]);
              return (
                <tr key={j.id}>
                  <td>{j.q}</td>
                  <td>
                    {!s ? <span className="sub">AI 분석 전</span>
                      : q ? <><span className="qid">{q.id}</span>{q.question}</>
                      : <span className="sub">해당 질문 없음</span>}
                  </td>
                  <td>{!s ? "" : q ? <span className="hit">잡아냄</span> : <span className="miss">놓침</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {c.review_notes.length > 0 && (
          <>
            <h3>사람이 검수하며 고친 부분</h3>
            <ul className="list">{c.review_notes.map((n, i) => <li key={i}>{n}</li>)}</ul>
          </>
        )}
      </div>
    </>
  );
}
