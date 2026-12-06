import type { ReviewSheet } from "@/lib/types";

const levelClass = (level: string) => (level === "높음" ? "high" : level === "중간" ? "mid" : "low");

export default function SheetView({ sheet, matched = new Set<string>() }: { sheet: ReviewSheet; matched?: Set<string> }) {
  const s = sheet;
  return (
    <div>
      <p className="one-liner"><b>{s.one_liner}</b></p>
      <div className="meta" style={{ marginTop: 12 }}>
        <span className="pill">단계: {s.stage?.level}</span>
      </div>
      <p className="sub">{s.stage?.reason}</p>

      <div className="grid2">
        <div className="field"><div className="k">문제</div>{s.problem}</div>
        <div className="field"><div className="k">해법</div>{s.solution}</div>
        <div className="field"><div className="k">사용자와 돈 내는 사람</div>{s.customer_and_payer}</div>
        <div className="field"><div className="k">요청 금액과 사용처</div>{s.ask}</div>
      </div>

      <h3>발표에서 확인된 근거</h3>
      <List items={s.evidence} render={(e) => (
        <><span className="pill grey">{e.type}</span> {e.claim}<span className="quote">“{e.source_quote}”</span></>
      )} />

      <h3>빈 정보</h3>
      <List items={s.gaps} render={(g) => (<>{g.item}<div className="sub">{g.why_it_matters}</div></>)} />

      <h3>리스크</h3>
      <List items={s.risks} render={(r) => (
        <><span className={`lvl ${levelClass(r.level)}`}>{r.level}</span>{r.risk}<div className="sub">{r.basis}</div></>
      )} />

      <h3>AI가 뽑은 질문</h3>
      <List items={s.questions} render={(q) => (
        <>
          <span className="qid">{q.id}</span>{q.question}
          {matched.has(q.id) && <span className="hit"> · 심사위원도 물음</span>}
          <div className="sub">{q.purpose}</div>
        </>
      )} />

      {s.transcription_issues?.length > 0 && (
        <>
          <h3>받아쓰기 오류로 보이는 부분</h3>
          <List items={s.transcription_issues} render={(t) => (<>“{t.original}” → {t.likely}</>)} />
        </>
      )}
    </div>
  );
}

function List<T>({ items, render }: { items: T[] | undefined; render: (item: T) => React.ReactNode }) {
  if (!items || items.length === 0) return <p className="sub">없음</p>;
  return <ul className="list">{items.map((item, i) => <li key={i}>{render(item)}</li>)}</ul>;
}
