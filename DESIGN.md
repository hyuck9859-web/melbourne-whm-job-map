---
version: alpha
name: Melbourne WHM Job Map
description: 한인 워홀러용 멜버른 구직 지도. Astryx(Meta) 뉴트럴 토큰 위에 구글 지도의 조작감(드래그·휠 확대·장소 패널·원형 액션 버튼)을 얹는다. 색은 지도 핀과 상태에만 쓰고 나머지는 흑백으로 둔다.
colors:
  bg: "#F1F1F1"
  surface: "#FFFFFF"
  muted: "#F6F6F6"
  text: "#000000"
  text-2: "#474747"
  text-3: "#6B6B6B"
  accent: "#1B1B1B"
  on-accent: "#FFFFFF"
  info: "#0074E2"
  info-text: "#0067CE"
  info-soft: "#E8F1FD"
  border: "#00000014"
  border-2: "#D4D4D4"
  open: "#137333"
  closed: "#C5221F"
  hire: "#1E8E3E"
  cat-korean: "#C9303A"
  cat-cafe: "#7B4A26"
  cat-events: "#0074E2"
  cat-retail: "#DF843F"
  cat-culture: "#A24BBF"
  badge-blue-bg: "#B9D7FF"
  badge-blue-text: "#003978"
  badge-green-bg: "#C6EBD0"
  badge-green-text: "#0B4A1F"
  badge-gray-bg: "#E2E2E2"
  badge-gray-text: "#1B1B1B"
  badge-yellow-bg: "#FAE19E"
  badge-yellow-text: "#4B3900"
  badge-red-bg: "#FFC4BE"
  badge-red-text: "#76000C"
  map-bg: "#E5E3DF"
typography:
  page-title:
    fontFamily: Figtree, Noto Sans KR
    fontSize: 26px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.01em
  place-title:
    fontFamily: Figtree, Noto Sans KR
    fontSize: 22px
    fontWeight: 600
    lineHeight: 1.3
  section:
    fontFamily: Figtree, Noto Sans KR
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: Figtree, Noto Sans KR
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  meta:
    fontFamily: Figtree, Noto Sans KR
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
  badge:
    fontFamily: Figtree, Noto Sans KR
    fontSize: 12px
    fontWeight: 600
    lineHeight: 22px
rounded:
  input: 6px
  element: 10px
  box: 12px
  sheet: 16px
  full: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  xxl: 28px
elevation:
  low: "0 1px 2px rgb(0 0 0/6%), 0 2px 6px rgb(0 0 0/8%)"
  med: "0 2px 4px rgb(0 0 0/6%), 0 4px 12px rgb(0 0 0/12%)"
  high: "0 4px 6px rgb(0 0 0/10%), 0 12px 28px rgb(0 0 0/18%)"
motion:
  fast: 125ms
  medium: 300ms
  sheet: 280ms cubic-bezier(.2,.8,.2,1)
components:
  tap-target: 36px (pointer:fine) / 44px (pointer:coarse)
  side-panel: 400px (≤1100px: 360px)
  app-bar: 56px
---

# Melbourne WHM Job Map — Design

## 출처

- 토큰: [Astryx](https://github.com/meta/astryx) 뉴트럴 테마 — `@astryxdesign/theme-neutral@0.7.21`, `@astryxdesign/core@0.7.21` (MIT, Copyright (c) Meta Platforms, Inc. and affiliates). 색·반경·그림자·모션 값을 그대로 옮겼고, 초록 배지 한 쌍(`badge-green`)만 같은 명도 규칙으로 추가했다.
- 지도: Google 지도 임베드(`maps.google.com/maps?ll=…&z=…&output=embed`, 키 없음). 상호작용 패턴은 Google 지도 웹을 따른다.

## 원칙

1. **데이터가 주인공.** 화면의 색은 지도 핀(업종), 영업 상태(초록/빨강), 구인 배지에만 쓴다. 나머지 UI는 흑백 Astryx 뉴트럴.
2. **모든 숫자에 출처와 날짜.** 공고 카드는 게시일·경과일·게시 기간·원문 링크를, 장소 상세는 "확인 2026.12.9 · 대조 결과"를 반드시 보여준다. 출처 없는 정보는 넣지 않는다.
3. **구글 지도처럼 조작된다.** 드래그로 이동, 휠·핀치·더블클릭으로 확대, 핀을 누르면 왼쪽 패널(모바일은 바텀시트)이 장소 상세로 바뀐다.
4. **판단을 대신 정리한다.** 각 공고에 "잘 맞음 / 지원 가능 / 조건 확인"과 이유 한 줄(이력서 조건: 주 3–4일, RSA, 리치먼드 거주, 디자인·SNS 경력 기준)을 붙인다.

## 레이아웃

| 영역 | 데스크톱(>820px) | 모바일(≤820px) |
|---|---|---|
| 앱 바 | 56px, 로고·제목·부제 + 세그먼트 탭 | 로고 + 탭(가로 스크롤), 560px 이하에서 제목 숨김 |
| 장소 패널 | 왼쪽 400px 고정 | 바텀시트 3단(peek ≈212px / half 52% / full H−56px), 손잡이 드래그·탭으로 전환 |
| 지도 | 나머지 전부 | 전체 화면, 컨트롤은 `--sheet` 높이만큼 위로 |
| 페이지(공고·직무·규정·검증) | 최대 1120px 중앙 | 1열, 표는 라벨-값 쌍으로 쌓기 |

## 지도 엔진

- 카메라 `{lat, lon, z}`를 직접 관리하고 Web Mercator(256px 타일)로 화면 좌표를 계산한다.
- 구글 임베드 iframe을 화면보다 넓게(사방 여백 `pad`) 띄우고 `translate/scale` 변환만으로 이동·확대한다. 화면이 프레임 밖으로 나가거나 정수 줌이 바뀌면 새 프레임을 불러와 `load` 1초 뒤 페이드인, 이전 프레임은 제거한다.
- **프레임 면적 상한 1.9MP.** 3.5MP 프레임에서는 구글이 확대 타일을 그리지 않아 회색으로 남는 것을 확인했다(2026.12.9). `pad`는 화면 짧은 변의 30%(100–300px)에서 시작해 면적이 상한 아래가 될 때까지 줄인다.
- 관성: 손을 떼기 전 100ms의 이동으로 속도를 구하고 2.2px/ms로 제한, 프레임당 0.92 감쇠.
- 휠: 누적 40 이상에서 한 단계(230ms 잠금), 트랙패드 핀치(ctrl+wheel)는 연속 확대 후 정수 줌으로 스냅. 줌 범위 11–19.
- 키보드: 지도에 포커스 후 방향키 이동, `+`/`−` 확대·축소. 핀은 버튼이라 Tab·Enter로 선택된다.
- 첫 화면은 필터가 없을 때 시티 반경 4.5km 안 장소에 맞추고, 필터·'전체 보기'는 해당 장소 전부에 맞춘다.
- 미리보기 환경(claude.ai 아티팩트)은 외부 iframe을 막으므로 안내 카드와 GitHub Pages 링크를 띄운다.

## 컴포넌트

- **핀**: 28×38 물방울, 업종 색 + 흰 테두리, 가운데 흰 점. 구인 중이면 오른쪽 위 초록 점(`hire`). 줌 16.5 이상에서 이름 라벨, 선택 시 1.32배 + 라벨 굵게. 출발지(리치먼드역)는 검은 사각 아이콘.
- **업종 칩**: 지도 왼쪽 위, 흰 알약 + `elevation.med`. 선택하면 `accent` 배경.
- **지도 컨트롤**: 오른쪽 아래 40px 흰 버튼 — 전체 보기, 리치먼드역, 확대/축소 묶음.
- **요약 타일 3개**: 구인 중 / 지금 영업 중(멜버른 시각) / 저장. 누르면 필터 토글(`aria-pressed`).
- **목록 항목**: 이름 · 평점 별 · (리뷰 수) · 구글 카테고리 · 리치먼드역 거리 / 주소 / 영업 상태 / 대표 공고 한 줄 / 구인·적합도 배지. 선택 항목은 `info-soft` 배경 + 왼쪽 3px `info` 막대.
- **장소 상세**: 제목 22px, 원형 액션 5개(길찾기 = `info` 채움, 저장, 전화, 웹사이트, 공유), 채용 섹션(공고 카드 / 공식 포털 상자 / 직접 문의 안내), "이 이력과 맞는 점", 정보 행(주소·복사·대중교통 경로, 요일별 영업시간·오늘 굵게, 전화, 웹, 공식 이메일, 구글지도), 진행 상태 세그먼트(관심·지원함·면접·합격·보류), 확인 각주.
- **공고 카드**: 적합도·직무·고용 형태 배지 → 급여/시간/조건/지원 정의 목록 → 이유 상자(`muted`) → 게시일·경과일 + "공고 원문". 게시 기간이 지나면 60% 불투명 + "게시 기간 지남".
- **배지 의미**: 초록 = 구인 중, 파랑 = 잘 맞음·공식 포털, 회색 = 지원 가능·직무·형태, 노랑 = 조건 확인·주방만 구인, 빨강 = 채용 마감·기간 지남, 검정 = 내 진행 상태.

## 상태 표시

- 영업 상태는 `Intl.DateTimeFormat(timeZone:'Australia/Melbourne')`로 계산한다. "영업 중 · 02:30 종료"(1시간 이내면 "곧"), "영업 종료 · 월요일 17:00 시작". 자정을 넘는 영업은 다음 날로 이어 계산한다.
- 공고 경과일은 실행 시점 기준으로 다시 계산하고, `validThrough`가 지나면 자동으로 흐리게 바꾼다.

## 접근성

- 모든 아이콘 버튼에 `aria-label`, 토글은 `aria-pressed`, 현재 탭은 `aria-current="page"`.
- 포커스 링 2px `info`, 지도 포커스는 안쪽 3px 링.
- 터치 환경에서 탭 대상 44px.
- `prefers-reduced-motion`에서 전환 효과 제거.
- 색만으로 구분하지 않는다: 구인·영업 상태는 항상 글자와 함께 쓴다.
