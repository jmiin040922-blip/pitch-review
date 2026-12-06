import Cases from "@/components/Cases";
import TryIt from "@/components/TryIt";
import { CASES, REVIEW_IS_DRAFT } from "@/lib/cases";

export default function Home() {
  const judged = CASES.filter((c) => c.ai_sheet);
  const totalJudge = CASES.reduce((n, c) => n + c.judge_questions.length, 0);
  const judgedJudge = judged.reduce((n, c) => n + c.judge_questions.length, 0);
  const caught = judged.reduce((n, c) => n + c.judge_questions.filter((j) => c.matches[j.id]).length, 0);

  const stats: [string, string][] = [
    [`${CASES.length}팀`, "분석한 실제 피칭"],
    [`${totalJudge}개`, "실제 심사위원 질문"],
    [judgedJudge ? `${caught} / ${judgedJudge}` : "—", "AI가 미리 잡아낸 질문"],
    [judgedJudge ? `${Math.round((caught / judgedJudge) * 100)}%` : "—", "질문 커버리지"],
  ];

  return (
    <div className="wrap">
      <header>
        <div className="eyebrow">PITCH → REVIEW SHEET</div>
        <h1>피칭 발표를 넣으면, 심사역이 먼저 물어야 할 것을 정리하는 AI 1차 검토 시트</h1>
        <p className="lead">
          초기 스타트업은 공개된 정보가 거의 없어서 발표 하나로 첫 판단을 해야 할 때가 많습니다. 이 도구는 발표 받아쓰기를 넣으면
          확인된 근거, 빈 정보, 리스크, 먼저 물어야 할 질문을 정리합니다. 점수는 매기지 않습니다. 판단은 심사역의 몫입니다.
        </p>
        <div className="stats">
          {stats.map(([num, label]) => (
            <div className="stat" key={label}><div className="num">{num}</div><div className="lab">{label}</div></div>
          ))}
        </div>
      </header>

      <h2>직접 써보기</h2>
      <TryIt />

      <h2>어떻게 검증했나</h2>
      <div className="steps">
        <div className="step"><b>1. 발표만 분리</b><span>미국 대학 교내 피칭 대회 녹음 4건을 받아쓰고, 발표와 심사위원 질의응답을 나눴습니다. 팀과 개인 이름은 지웠습니다.</span></div>
        <div className="step"><b>2. AI 1차 검토</b><span>이 도구에 발표 부분만 넣어 검토 시트를 만들었습니다. AI는 심사위원 질문을 보지 못한 상태입니다.</span></div>
        <div className="step"><b>3. 실제 질문과 비교</b><span>AI가 뽑은 질문 8개가 심사위원이 실제로 한 질문을 잡아냈는지 직접 판정하고, AI가 틀린 부분을 고쳐 기록했습니다.</span></div>
      </div>

      <h2>사례 4건</h2>
      {REVIEW_IS_DRAFT && (
        <p className="sub" style={{ marginBottom: 12 }}>
          ※ 판정과 검수 기록은 현재 초안이며 검토 중입니다.
        </p>
      )}
      <Cases cases={CASES} />

      <h2>한계</h2>
      <div className="card">
        <ul className="limits">
          <li>사례가 4건뿐이고 모두 한 대학 피칭 대회의 아주 초기 팀입니다. 커버리지 수치는 경향을 보는 용도이지 일반화할 수 있는 성능 지표가 아닙니다.</li>
          <li>자동 받아쓰기 오류가 많습니다. 같은 팀 이름이 녹음 안에서 여러 표기로 잡혔고, 한 팀은 발표 중간이 녹음되지 않았습니다.</li>
          <li>&lsquo;잡아냈는가&rsquo;는 같은 것을 확인하려는 질문인지를 기준으로 사람이 판정했으며, 주관이 들어갈 수 있습니다.</li>
          <li>슬라이드 없이 말만 분석했습니다. 실제 심사에는 IR 자료, 재무 데이터, 레퍼런스 확인이 함께 필요합니다.</li>
        </ul>
      </div>

      <footer>발표 원문과 녹음은 개인정보 보호를 위해 공개하지 않습니다. 입력한 내용은 분석에만 쓰이고 저장되지 않습니다.</footer>
    </div>
  );
}
