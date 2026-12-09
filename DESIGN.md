---
version: alpha
name: Melbourne WHM Job Map
description: 한인 워홀러용 멜버른 구직 대시보드. 이력서의 크림슨 레드와 흰 종이, 검은 괘선을 그대로 가져와 '내 이력서로 만든 구직 보드'처럼 보이게 한다.
colors:
  primary: "#B3121F"
  primary-dark: "#FF5A63"
  ink: "#151515"
  ink-dark: "#F2EFEE"
  paper: "#FFFFFF"
  paper-dark: "#141313"
  surface: "#F6F4F3"
  surface-dark: "#1E1C1C"
  rule: "#D9D4D2"
  rule-dark: "#3A3636"
  muted: "#5E5A59"
  muted-dark: "#B3ADAB"
  cat-korean: "#B3121F"
  cat-events: "#1D5BBF"
  cat-retail: "#B25E00"
  cat-culture: "#6C3AA8"
  status-pool: "#1D5BBF"
  status-ask: "#9A5200"
  status-closed: "#5E5A59"
  focus: "#1D5BBF"
typography:
  display:
    fontFamily: Gothic A1
    fontSize: 28px
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: -0.02em
  title:
    fontFamily: Gothic A1
    fontSize: 20px
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: -0.01em
  kpi:
    fontFamily: Gothic A1
    fontSize: 22px
    fontWeight: 800
    lineHeight: 1.1
  body:
    fontFamily: Noto Sans KR
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: Noto Sans KR
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: 6px
  md: 10px
  full: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  sidebar: 380px
  drawer: 380px
  tap: 44px
motion:
  state-change:
    duration: 150ms
    timingFunction: ease-out
  drawer:
    duration: 220ms
    timingFunction: cubic-bezier(.2,.8,.2,1)
components:
  tab:
    textColor: "{colors.muted}"
    typography: "{typography.label}"
    height: "{spacing.tap}"
  tab-active:
    textColor: "{colors.ink}"
  chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: "{spacing.tap}"
  chip-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    height: "{spacing.tap}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: "{spacing.tap}"
  pin:
    size: 18px
    rounded: "{rounded.full}"
  pin-selected:
    size: 26px
  list-row:
    backgroundColor: "{colors.paper}"
    padding: 12px
  list-row-selected:
    backgroundColor: "{colors.surface}"
  drawer:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.md}"
    width: "{spacing.drawer}"
    padding: 16px
  kpi:
    typography: "{typography.kpi}"
    textColor: "{colors.ink}"
---

# Melbourne WHM Job Map

## Overview

구직하는 사람이 매일 열어보는 **작업 도구**다. 첫 화면은 곧바로 지도 대시보드: 왼쪽에 검색·필터·목록, 가운데에 화면 대부분을 차지하는 실제 구글 지도, 장소를 고르면 오른쪽에 상세 서랍이 열린다. 장식보다 "어디에, 무엇을, 어떻게 지원하나"가 한눈에 보여야 한다.

시각적 아이디어는 사용자의 **이력서**다. 이름에 쓰인 크림슨 레드, 흰 종이, 검은 괘선을 그대로 쓴다. 덕분에 이 앱은 "내 이력서로 만든 구직 보드"처럼 느껴진다.

데이터 정직성이 디자인 원칙의 일부다. 모든 장소는 출처와 확인일을 달고, 확인하지 못한 정보는 비우거나 '미확인'으로 쓴다. 근사치는 모양(◇)과 글로 모두 표시한다.

## Colors

- **Primary 크림슨**은 한 화면에 한두 군데만: 제목, 주 행동 버튼(구글지도에서 보기), 한식당 카테고리.
- 카테고리 색 4개(한식당 크림슨, 이벤트 블루, 리테일 앰버, 문화 바이올렛)는 핀, 목록 점, 필터 칩에만 쓴다. 본문 글자색으로 쓰지 않는다.
- 상태는 **색 + 글자**로 함께 전달한다(색만으로 의미를 싣지 않음): 상시 모집 풀(블루), 직접 문의(앰버), 마감·공고 없음(회색).
- 다크 모드는 같은 구조를 밤 버전으로: `*-dark` 토큰. 구글 지도 타일은 라이트 그대로 둔다.

## Typography

- 제목·KPI 숫자: Gothic A1 800. 본문: Noto Sans KR 400/500/700.
- 크기는 네 단계만: display 28 / title 20 / body 16 / label 13. 13px 미만 금지.
- 숫자(평점, 거리, 시급)는 줄바꿈 금지(`white-space: nowrap`).

## Layout

- **데스크톱(≥ 980px)**: 화면 높이 꽉 찬 앱. 헤더(제목 + KPI 4개 + 탭) / 본문 = 사이드바 380px + 지도. 상세 서랍은 지도 위 오른쪽에 380px로 겹친다.
- **태블릿(600–980px)**: 지도 위, 목록 아래로 쌓고 지도 높이 58vh.
- **모바일(< 600px)**: 제목 → KPI(2×2) → 탭 → 지도 → 목록. 상세 서랍은 아래에서 올라오는 시트.
- 탭: 지도 · 직무 매칭 · 일정·규정 · 잡 보드 · 검증 기록. URL 해시(#map, #roles, #rules, #boards, #sources)로 공유 가능.
- 좌우 여백 최소 16px, 가로 스크롤 금지.

## Elevation & Depth

평면이 기본. 지도 위에 떠 있는 요소(서랍, 지도 컨트롤, 범례)만 얇은 테두리 + 작은 그림자 한 단계를 쓴다. 카드에 큰 그림자 금지.

## Shapes

- 버튼·입력·서랍 모서리 6–10px, 칩과 상태 배지는 완전 둥근 알약형.
- 핀: 원 = 구글지도 좌표로 확인된 위치. ◇(마름모) = 블록 단위 근사 위치(현재 전 항목 구글 좌표라 미사용, 규칙만 유지).

## Motion & Micro-interaction

- 상태 변화(hover, 선택, 칩 토글) 150ms ease-out. 서랍 열림 220ms.
- 선택된 핀은 커지고 검은 테두리, 목록 행은 배경색 변화 + 왼쪽 컬러 바. 핀↔목록↔서랍이 항상 같은 장소를 가리킨다.
- `prefers-reduced-motion`이면 모든 전환 제거.

## Voice & Content Strategy

- 짧고 구체적인 한국어. "지원 가능성 높음" 같은 추측 대신 "MCG 공식 페이지: 보통 연 1–2회 모집"처럼 출처 있는 사실.
- 채용 상태는 세 가지 표현만: **상시 모집 풀**, **공개 공고 없음 · 직접 문의**, **마감 · 공고 없음**.
- 숫자에는 기준을 붙인다: "리치먼드역에서 직선 0.7km", "구글 평점 4.7 (30,797)".

## Components

- **KPI**: 큰 숫자 + 한 줄 설명. 헤더에 4개(확인된 장소 수, 구글지도 대조 결과, 캐주얼 최저시급, 가장 가까운 경기장 거리).
- **Tab**: 44px 높이, 선택 시 검은 글자 + 크림슨 밑줄 3px.
- **Chip(필터)**: 알약형, 카테고리 색 점 + 이름 + 개수. 선택 시 검정 반전. `aria-pressed`로 상태 노출.
- **List row**: 색 점 · 이름 · 부제 · 상태 배지 · 평점 · 거리. 행 전체가 버튼.
- **Pin**: 지도 위 HTML 버튼(44px 터치 영역 안에 18px 점). 이름은 툴팁과 선택 시 라벨로.
- **Drawer**: 이름, 카테고리, 구글 평점, 이력서 적합 이유, 주소·전화·이메일·거리, 상태 배지, 행동 버튼(구글지도에서 보기 / 지도에서 자세히 / 채용 페이지 / 웹사이트 / 번호 복사), 내 진행 상태 선택, 출처.
- **Button**: 주 행동 1개만 크림슨 채움, 나머지는 테두리 버튼. 외부로 나가는 링크는 ↗ 아이콘.

## Do's and Don'ts

- Do: 모든 클릭 대상 44px 이상, hover·focus·pressed 상태 모두 제공.
- Do: 지도 오버뷰 모드에서 지도를 직접 끌 수 없다는 점을 컨트롤 문구로 알려 주고, '지도에서 자세히'로 구글지도를 직접 조작하게 한다.
- Do: 구글지도에서 영구 폐업으로 나오는 곳은 목록에서 빼고 검증 기록에 남긴다.
- Don't: 확인 안 된 전화번호·공고·날짜를 채워 넣지 않는다.
- Don't: 이모지 아이콘, 보라 그라데이션, 카드 위 장식 바, 의미 없는 장식 도형.
- Don't: 이력서의 개인 연락처(전화·이메일)를 공유 페이지에 넣지 않는다.
