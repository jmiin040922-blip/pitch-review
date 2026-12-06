import type { Case, ReviewSheet } from "./types";
import teamA from "@/outputs/team_a.json";
import teamB from "@/outputs/team_b.json";
import teamC from "@/outputs/team_c.json";
import teamD from "@/outputs/team_d.json";

// 판정과 검수 기록이 아직 초안이면 true. 직접 확인을 마치면 false로 바꾸기
export const REVIEW_IS_DRAFT = true;

// 사례 데이터
// ai_sheet: 이 사이트에 발표 원문(private/team_x_pitch.txt)만 넣어 나온 결과 그대로 (outputs/ 폴더, 2026-12-06 실행)
// matches: 판정이 끝나면 { J1: "Q3", J2: null, ... } 형태로 채우기
// review_notes: AI 결과에서 틀리거나 과장된 부분을 고친 기록

export const CASES: Case[] = [
  {
    team_code: "Team A",
    sector: "의료기기",
    title: "대동맥 스텐트그래프트 시술 전 개조 과정 표준화 도구",
    ask_label: "금액 언급 없음",
    note: "녹음이 발표 도중부터 시작됨",
    judge_questions: [
      { id: "J1", q: "지원금을 받으면 어디에 쓸 건가? 테스트는 자체적으로 하나, 파트너와 하나?" },
      { id: "J2", q: "기존에 의사들이 직접 만들어 쓰는 도구들은 왜 FDA 심사를 거치지 않았나? 너희 도구는 어떻게 승인받을 만큼 다른가?" },
      { id: "J3", q: "사용자 테스트는 어땠나? 의사들에게 이게 정말 큰 고통인가, 아니면 시간 절약 정도의 문제인가?" },
      { id: "J4", q: "대안이 없다는 근거, 그리고 이 해법이 확장되고 팔릴 수 있다는 시장 근거는?" },
    ],
    ai_sheet: teamA as ReviewSheet,
    matches: { J1: "Q8", J2: "Q1", J3: "Q3", J4: "Q7" },
    review_notes: [
      "AI가 받아쓰기 오류 'PMEC/position modified N-graph'를 의사 개조 스텐트 그라프트(PMEG)로 맞게 추정함.",
      "인용문 일부를 원문과 다르게 정리함: '8 ,000'을 '8,000'으로 고쳤고, 떨어진 두 구절을 '...'로 이어 붙임. 인용은 원문 그대로여야 하므로, 이후 프롬프트에 '인용은 원문 글자 그대로' 규칙을 추가함.",
    ],
  },
  {
    team_code: "Team B",
    sector: "의료기기",
    title: "방광암 조직검사 시 조직 층을 구분하는 소형 영상 프로브",
    ask_label: "$5,000",
    note: "발표 중간 부분이 녹음되지 않음",
    judge_questions: [
      { id: "J1", q: "외과의 말고, 병원이 실제로 돈을 낼 거라는 근거가 있나?" },
      { id: "J2", q: "지금까지 받은 $7,000은 어디에 썼고, 이번 $5,000은 구체적으로 어디에 쓸 건가?" },
      { id: "J3", q: "프로토타입을 실제 사용자나 병원과 테스트해봤나?" },
      { id: "J4", q: "똑같은 문제를 풀려는 다른 회사가 있나?" },
      { id: "J5", q: "돼지 방광 실험은 어떻게 됐나? 목표가 뭐였고 무엇을 확인했나?" },
    ],
    ai_sheet: teamB as ReviewSheet,
    matches: { J1: "Q5", J2: "Q2", J3: "Q4", J4: "Q7", J5: "Q1" },
    review_notes: [
      "발표 중간이 녹음되지 않아 AI가 단계를 'Team'으로 판단함. 질의응답에 따르면 시술 도구 구매, 돼지 방광 실험, 사용성 평가 예정까지 진행돼 실제로는 Product 단계에 가까움. 입력 정보가 빠지면 단계를 낮게 보는 경향 확인.",
      "J2(지금까지 쓴 $7,000의 사용처)는 AI 질문 Q2가 이번 $5,000 사용처만 물어 절반만 잡음.",
    ],
  },
  {
    team_code: "Team C",
    sector: "의료기기",
    title: "초음파 검사자가 프로브를 과하게 쥐면 진동으로 알려주는 장치",
    ask_label: "$3,000",
    note: "",
    judge_questions: [
      { id: "J1", q: "배터리는 어디에 넣나? 진동을 환자가 느끼지는 않나?" },
      { id: "J2", q: "배터리 방식이면 충전은 어떻게 하나? 업무 흐름에 부담이 되지 않나?" },
      { id: "J3", q: "교육용이면서 병원에서도 쓴다면, 실제로 돈을 내는 사람은 누구인가?" },
      { id: "J4", q: "연 $4,000 가격은 무엇을 근거로 정했나? 병원이 부상자 한 명에 $120,000을 쓴다면 왜 가격이 $4,000인가? 전체 비즈니스 모델은?" },
      { id: "J5", q: "병원이 이 문제를 막기 위해 실제로 돈을 쓸 거라는 근거가 있나?" },
    ],
    ai_sheet: teamC as ReviewSheet,
    matches: { J1: null, J2: null, J3: "Q1", J4: "Q1", J5: null },
    review_notes: [
      "AI가 요청 금액 $3,000을 '받아쓰기 오류 가능성'으로 의심했으나 녹음상 실제 금액이 맞음. 근거 없는 의심.",
      "놓친 질문 J1·J2(배터리 위치, 충전, 환자 접촉)는 기기를 실제로 쓰는 장면을 떠올려야 나오는 질문. AI는 시장·가격·규제 질문은 잘 잡았지만 현장 사용 맥락은 놓침.",
    ],
  },
  {
    team_code: "Team D",
    sector: "소비재",
    title: "대학 여학생 대상 게임데이 핀",
    ask_label: "$4,500",
    note: "",
    judge_questions: [
      { id: "J1", q: "차별점이 디자인인데 디자인은 자동화가 안 된다. 주문이 몰리면 혼자서 어떻게 감당하나?" },
      { id: "J2", q: "다른 대학으로 넓히는 계획과 일정은?" },
      { id: "J3", q: "학교마다 디자인을 어떻게 맞추고, 그걸 어떻게 많은 학교로 확장하나?" },
      { id: "J4", q: "다른 학교의 문화나 유행을 잘 모르는데, 거기서도 지금 같은 공감을 어떻게 만들 건가?" },
    ],
    ai_sheet: teamD as ReviewSheet,
    matches: { J1: "Q7", J2: "Q8", J3: null, J4: null },
    review_notes: [
      "AI가 '최근 2개월 600개'와 '약 2년 매출'을 기간 충돌로 지적했으나, 앞은 최근 판매량이고 뒤는 누적 매출이라 함께 성립할 수 있음. 과잉 지적.",
      "놓친 질문 J3·J4(학교별 디자인 맞춤, 다른 학교 문화 이해)는 이 창업자의 핵심 차별점이 다른 캠퍼스에서도 통하는지에 대한 질문. AI는 라이선스·마진 같은 일반 체크리스트에 집중함.",
    ],
  },
];
