# PRD — 직장 불만 → 검증된 제품 기회(Validated Opportunity) 생성기

## 0) 목적 한 줄
직장인의 “업무 불만(Frustration)”을 입력받아 **근거(Evidence) 기반으로 빈도·대체재·시장·지불의사**를 점수화하고, 아이디어 백로그로 저장/비교해 **실행 가능한 창업 기회**로 전환한다.

---

## 1) 범위 정의 (지금은 결제 제외)
### 포함(In Scope)
- Google 로그인(Supabase Auth)
- Pain Point 입력 → 검증 실행 생성 → 결과 스코어카드 표시
- 근거(Evidence) 수집/저장/노출(출처 링크/스니펫/수집시각)
- 아이디어 백로그 저장/비교/상세(추세 포함)
- Free 사용량 제한(월 N회) + 권한 레이어(Plan)만 구축

### 제외(Out of Scope, 추후)
- Toss 결제/구독 결제 플로우(대신 plan/entitlement 구조만 선구축)
- 완전 자동화된 시장규모/검색량/지불의사 “정밀 수치” (초기엔 추정치/신호 중심)
- 대규모 크롤링(약관/차단 리스크가 큰 방식은 지양)

---

## 2) 타깃 사용자
- “일하면서 매일 불편을 느끼는” **직장인 전문직/사무직**
- 창업 관심은 있으나 “검증 없이 시간/돈을 쓰기 싫은” 사용자
- 핵심 질문
  - 나만 겪는 문제인가?
  - 이미 솔루션이 있나?
  - 시장이 있나?
  - 돈을 내고 해결할까?

---

## 3) 핵심 유저 플로우
1. **랜딩(`/`)** → 가치 제안 + 샘플 결과 + 시작 CTA
2. **로그인(`/login`)** → Google OAuth(Supabase)
3. **온보딩(`/onboarding`)**(최초 1회)
   - 직무/산업/팀 규모/지역/결제 가능 주체(개인/팀)/업무툴
4. **불만 입력(`/app/new`)**
   - 가이드 질문으로 입력 품질 향상
5. **검증 실행 생성**
   - Edge Function에서 Evidence 수집 + 점수 산출 + DB 저장
6. **결과 확인(`/app/results/:runId`)**
   - 4축 점수 + 등급 + 근거 링크
   - “백로그 저장”
7. **백로그(`/app/backlog`)**
   - 비교/정렬/필터로 여러 기회 판단
8. **아이디어 상세(`/app/idea/:ideaId`)**
   - run 히스토리, 추세, 다음 단계 체크리스트

> 결제는 제외하되, “Pro 기능(준비 중)” UI 영역은 라우트/레이아웃만 미리 구축 가능.

---

## 4) 제품 목표/성공지표 (MVP)
### 사용자 행동 목표
- 첫 세션에서 **검증 1회 실행** 완료
- 결과 페이지에서 **근거(Evidence) 클릭/확인** 발생
- 백로그에 **아이디어 1개 저장**

### MVP KPI(예시)
- Activation: 가입 후 24시간 내 run 생성 비율
- Trust: 결과 페이지 Evidence 링크 클릭률
- Retention: 7일 내 재검증(run) 비율
- Backlog Use: 백로그 저장/비교 사용률

---

## 5) 기능 요구사항

### 5.1 인증/계정
- Supabase Auth + Google OAuth
- 프로필(`profiles`)에 온보딩 정보 저장

### 5.2 Pain Point 입력(`/app/new`)
- 단일 텍스트 입력 + 보조 질문(접기/펼치기)
- 최소 입력 길이/금칙어/개인정보 경고(전화번호/이메일 등 포함 시 마스킹 안내)
- 제출 시 월 사용량 제한 체크(Free N회)
- 가이드 질문 응답은 구조화 필드로 저장(재검증/비교 정확도 향상)

**가이드 질문(예시)**
- 언제/어떤 상황에서 발생하나요?
- 얼마나 자주 발생하나요?
- 지금은 어떻게 해결하고 있나요(대안/임시방편)?
- 시간 손실/비용/리스크가 있나요?
- 개인 결제인가요 팀/회사 결제인가요?

**가이드 응답 저장 필드(권장)**
- `context.frequency`
- `context.current_workaround`
- `context.cost_or_risk`
- `context.payer`

### 5.3 검증 실행(Edge Function)
- 입력 정규화(핵심 문제 요약, 키워드 생성)
- Evidence 수집(초기 현실 전략)
  - **대체재(Existing Solutions)**: 솔루션 후보 링크/요약
  - **빈도(Frequency)**: 유사 불만 스레드/포스트 링크/스니펫
  - 시장규모/지불의사: 온보딩 기반 “신호/추정” + 제한된 근거
- 점수 산출(0~100) + 등급(A~F)
- DB 저장: `pain_points` → `validation_runs` → `evidence`

**정규화 규칙(초기)**
- 입력 문장에서 불필요한 감탄/수식어 제거
- 핵심 문제는 1문장, 명사형으로 요약
- 키워드는 3~7개로 제한

### 5.4 결과 페이지(`/app/results/:runId`)
- 총점(0~100) + Letter Grade
- 4축 점수 + 컬러 신호(좋음/중간/낮음)
- 각 축 Evidence 리스트(출처명/스니펫/URL/수집 시각)
- “백로그 저장” 버튼
- “추정” 배지 + 점수 산출 요약(설명 가능성)

### 5.5 백로그(`/app/backlog`)
- 리스트/테이블 뷰
- 컬럼: 제목, 총점, 4축, 최근 run, 상태, 태그
- 정렬: 총점/최근/빈도/지불의사 등
- 필터: 직무/태그/상태
- 비교: Top 3 추천(기본 정렬로 제공)

### 5.6 아이디어 상세(`/app/idea/:ideaId`)
- 요약/태그/상태 편집
- run 히스토리 + 점수 추세 그래프(최근 3~10회)
- 다음 단계 체크리스트(기본 템플릿)
- Pro(준비 중) 섹션은 잠금 UI로만 노출 가능

**상태 값(enum)**
- `new`
- `researching`
- `validating`
- `paused`
- `archived`

**태그/추천 기준(초기)**
- 태그는 3~6개 권장
- 추천 기준: 문제 도메인 키워드 + 대체재 카테고리 + 직무/산업

---

## 6) 점수 모델(초기 단순 버전)
> MVP는 “정확도”보다 **일관성 + 설명 가능성**이 우선. 모든 점수는 Evidence와 함께 제시.

### 6.1 축별 점수(0~100)
- **Frequency**
  - 유사 불만 Evidence 개수 + 최근성 가중치
- **Existing Solutions**
  - 솔루션 후보 수가 너무 많으면 하향
  - 차별화 키워드(니치/특정 워크플로/규제/현지화 등)가 있으면 상향
- **Market Size (추정)**
  - 온보딩 직무/산업/팀 규모 기반 버킷 점수(소/중/대)
- **WTP (추정)**
  - 시간 절감/리스크/손실 키워드 + 팀 결제 가능성(온보딩)

### 6.2 등급(A~F)
- A: 85~100
- B: 75~84
- C: 65~74
- D: 50~64
- F: 0~49

---

## 7) 신뢰(Trust) 규칙
- **근거 없는 주장 금지**
  - 각 축 점수는 Evidence 최소 1개 이상 연결(Free는 축당 3개 권장)
- UI 문구는 확정적 표현 금지
  - “~로 추정”, “~신호”, “~가능성” 사용
- Evidence는 “수집 시각”을 반드시 표시
- 중복 출처는 1개로 합산(유사 링크/동일 도메인)
- 축별 Evidence는 최소 2종 이상의 출처 유형 확보(예: 커뮤니티/리뷰/문서)

---

## 8) Free 정책(결제 없이도 제한은 적용)
- 월 검증 N회(예: 20회)
- Evidence 제한: 축당 3개(또는 총 12개)
- Pro 기능은 “준비 중” 또는 “Plan 필요” 배지로만 처리(결제 연동 전)
- 월 한도 리셋 기준: UTC 매월 1일 00:00
- 한도 초과 시 UX: 다음 리셋 안내 + 업그레이드 유도 문구

> 추후 Toss 결제 도입 시, `profiles.plan`을 업데이트하는 방식으로 해금.

---

## 9) 페이지/라우트 구조 (React Router v7)
### Public
- `/` 랜딩
- `/pricing` (결제는 나중이지만 비교표/로드맵 페이지로 활용 가능)
- `/login`

### Auth Required
- `/onboarding`
- `/app/new`
- `/app/results/:runId`
- `/app/backlog`
- `/app/idea/:ideaId`
- `/app/idea/:ideaId/competition` (준비 중)
- `/app/idea/:ideaId/discovery` (준비 중)
- `/app/settings`

---

## 10) 디자인 시스템
### 10.1 컬러 팔레트(고정)
- Primary Ink Blue: `#1E3A5F`
- Workspace White: `#FAFAFA`
- Insight/Premium Amber: `#F59E0B`
- Positive Sage: `#10B981`
- Danger: `#EF4444`
- Muted Text: `#64748B`
- Border: `#E2E8F0`

### 10.2 타이포
- Heading: **Outfit**
- Body: **Plus Jakarta Sans**

### 10.3 UI 원칙
- “분석 툴” 느낌(과장/장식 최소화)
- 점수: **숫자(0~100) + Letter Grade** 동시 표기
- Evidence: 링크/스니펫/수집시각을 카드 형태로 명확하게

---

## 11) 기술 스택
### Frontend
- React + TypeScript
- React Router v7 (loader/action 중심)
- Tailwind CSS v4
- shadcn/ui (base-ui 기반)
- React Hook Form + Zod
- Recharts(점수/추세)

### Backend
- Supabase
  - Postgres
  - Auth(Google)
  - Edge Functions(검증 실행)
  - Storage(향후 export)

---

## 12) 데이터 모델(Supabase)
### 12.1 테이블(최소)
- `profiles(user_id pk, job_role, industry, team_size, region, tools jsonb, plan text, created_at)`
- `pain_points(id uuid pk, user_id, raw_text, normalized_problem, context_jsonb, created_at)`
- `ideas(id uuid pk, user_id, title, summary, tags text[], status, created_at)`
- `validation_runs(id uuid pk, user_id, pain_point_id, idea_id nullable, scores jsonb, grade text, created_at)`
- `evidence(id uuid pk, run_id, dimension text, source_name, source_url, snippet, metric_jsonb, collected_at)`
- `usage_counters(user_id, yyyymm text, runs_count int)`

### 12.2 RLS
- 모든 user-owned 테이블: `auth.uid() = user_id`
- `evidence`: `run_id`의 user_id를 통해 접근 제한

---

## 13) Edge Function 요구사항
### `validate-painpoint`
입력: `raw_text`, `profile_context`(직무/산업 등)  
출력: `runId`

처리:
1) 핵심 문제 요약 + 키워드 생성
   - 불필요한 감탄/수식어 제거
   - 핵심 문제 1문장, 명사형 요약
   - 키워드 3~7개 제한
2) Evidence 수집(대체재/빈도 우선)
   - 중복 출처 제거(유사 링크/동일 도메인)
3) 점수 산출 + 등급 계산
4) DB 저장 후 runId 반환

---

## 14) MVP 완료 기준(DoD)
- Google 로그인/세션 유지/로그아웃
- `/app/new` 제출 → run 생성 → `/app/results/:runId` 정상 표시
- Evidence 클릭 시 외부 링크 정상 오픈
- 백로그 저장/리스트/상세 동작
- 월 사용량 제한 적용
- 모든 축 점수는 Evidence 최소 1개 이상 연결(부족 시 “근거 부족” 표시)

---

## 15) 향후 확장(토스 결제 포함) — 메모
- Toss 결제 연동 시 `profiles.plan` 또는 `subscriptions` 테이블 업데이트
- Entitlement 함수로 Premium 기능 접근 제어(프론트/백 공통)
