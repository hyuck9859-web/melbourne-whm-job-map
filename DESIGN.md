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

1. **데이터가 주인공.** 색은 지도 표시(직종·시세), 위험 표시(노랑), 상태 배지에만 쓴다. 나머지 UI는 흑백 Astryx 뉴트럴.
2. **모든 사실에 출처와 근거 문장.** 공고·매물은 원문 링크, 게시일, 수집 시각을 보여 주고, 자동으로 붙인 태그·경고마다 그 판단의 근거가 된 원문 문장을 함께 보여 준다. 규정·숫자는 공식 기관 페이지 링크를 단다. 공식 출처가 없는 조언은 "실전 팁"으로 표시한다.
3. **구글 지도처럼 조작된다.** 드래그로 이동, 휠·핀치·더블클릭으로 확대, 표시를 누르면 왼쪽 패널(모바일은 바텀시트)이 상세로 바뀐다.
4. **판단을 대신 정리하되 이유를 보인다.** 이력서·조건을 넣으면 공고마다 점수(잘 맞음 70+ / 지원 가능 50+ / 조건 확인)와 이유 목록(✓ 맞음, ✕ 안 맞음, ! 확인)을 보여 준다. 이력서는 브라우저 안에서만 읽고 원문은 저장하지 않는다.

## 레이아웃

| 영역 | 데스크톱(>820px) | 모바일(≤820px) |
|---|---|---|
| 앱 바 | 로고·제목·업데이트 시각 + **잡 / 부동산 토글**(개수 표시) + 화면 탭 | 로고 + 토글, 화면 탭은 하단 바로 이동 |
| 목록 패널 | 왼쪽 400px 고정, 목록만 스크롤 | 바텀시트 3단(peek ≈196px / half 58%로 시작 / full H−56px). 시트 전체가 한 페이지처럼 스크롤되어 검색창만 위에 남고 필터는 위로 사라짐. 반쯤 연 시트에서 목록을 밀면 full로 커지고, full에서는 아래 가운데 '지도 보기' 버튼. 공고를 누르면 상세는 full(지도 핀에서 열면 half), 목록으로 돌아오면 보던 위치로. 요약 칸·정렬·필터는 가로로 넘기는 한 줄, '볼 만한 공고'는 옆으로 넘기는 카드 |
| 뒤로 가기 | 목록에서 연 상세는 기록 하나를 남겨 브라우저·휴대폰 뒤로 가기가 상세만 닫고 보던 목록 위치로 돌아감. 사진 크게 보기도 뒤로 가기로 사진만 닫힘 | 같음 |
| 지도 | 나머지 전부 | 전체 화면, 컨트롤은 `--sheet` 높이만큼 위로 |
| 하단 바 | 없음 | 지도 · 준비·플랜 · 내 이력서 · 가이드 · 출처 (5칸, 안전 영역 여백 포함) |
| 페이지(내 이력서·준비·2주 플랜·가이드·출처) | 최대 1120px 중앙 | 1열, 표는 라벨-값 쌍으로 쌓기 |

## 데이터

- `scripts/collect.py`(표준 라이브러리만)가 매일 GitHub Actions에서 돌아 `data/jobs.json`, `data/homes.json`, `data/geo.json`을 갱신한다.
- 호주바다: 이용약관은 허락 없는 자동 수집을 금지한다. 개인용이라 운영자 판단(2026-12-11)으로 `HOJUBADA=1`(매일 워크플로가 설정)일 때 수집한다. 사이트맵의 lastmod가 바뀐 글만 받고(요청 사이 2초, 재시도 없음), 이미 받은 글은 분류 규칙이 바뀌어도 다시 받지 않고 저장된 제목·발췌로 다시 분류한다. 403·429를 받으면 그 자리에서 멈추고 이전 데이터를 유지한다. 읽었지만 화면에 싣지 않는 글(구직 글, 방 구하는 글, 반복 게시로 접힌 글, 삭제된 글)은 `data/hb_seen.json`에 lastmod와 함께 기억해 바뀌기 전까지 다시 받지 않는다. 꺼져 있으면 `hb_paused()`가 이전 글 중 기간 안의 것만 남기고 `sources.hojubada.paused`를 기록하며, 화면은 '수집 멈춤'을 표시한다.
- 코미디 페스티벌(`src_micf`): 채용 페이지의 `<h4>` 직무 묶음마다 START DATE·END DATE·APPLICATIONS CLOSE(AEDT → UTC, `until`이 되어 마감 뒤 자동으로 빠짐)와 설명·선발 기준·직무 안내 PDF(링크 글자가 'Position Description'인 것만, 이름과 짝지어)·지원 양식을 읽는다. PDF는 표준 라이브러리 `pdf_text`(Flate 풀기 + 글꼴 ToUnicode)로 읽고, 단어 사이 공백이 믿을 수 없어 공백을 뺀 글에서 Training dates·Start/Finish date·Hours of work·Place of work·시급(`$xx.xx` 뒤 hourly/p/h)·Live Performance Award 등급을 찾는다. 못 찾은 값은 비워 두고(시급 없음 = 연봉·FTE 직무), PDF를 못 받으면 저장하지 않아 다음 날 다시 받는다. 선발 기준에 직원 관리 경험이 있으면 `senior` 태그. 레코드: `dates{train,start,end,close,closeTxt}`, `pd`, `apply`, `payNote`, `roster`, `stay`(기간 내내 멜버른 거주 조건).
- 볼 만한 공고(`briefOf`·`picks`): 문장은 레코드 값과 `score()`의 근거만으로 조립한다(번역·요약 생성 없음). 마감은 `Intl`로 Asia/Seoul·Australia/Melbourne 두 시간대. 프로필에 `from`(일 시작 가능일)·`days`(원하는 주 근무일)를 더해 `score()`가 날짜·캐주얼 근무를 비교한다. 알림 벨의 '추천'도 같은 `picks()` 중 지원 마감이 있는 공고로 매번 다시 만든다(손으로 적은 항목 없음, 제목을 누르면 앱 안 상세). 목록 카드는 필터가 없을 때만, 마감이 남은 공고(점수 35 이상, 점수→마감 순) 다음 마감 없는 이틀 안 새 공고(점수 75 이상), 최대 두 개.
- 공고: 호주바다 구인(사이트맵 → 글의 JobPosting 구조화 데이터, 새 글·수정된 글만), Employment Hero 멜버른 목록(robots.txt Crawl-delay 10초 준수), Crown 채용 Workday 검색(API가 거절하면 robots.txt가 허용하는 채용 사이트맵을 한 번 읽고, 그것도 429면 차단을 우회하지 않고 이전 데이터를 유지), Arts Centre Melbourne·NGV 채용(같은 채용 플랫폼: 사이트맵 → 공고의 JobPosting, Crawl-delay 5초 준수). 매물: 호주바다 숙소.
- Flatmate Finders(`src_ffinders`): `/rooms/melbourne?page=1..FF_PAGES(25)` 목록의 `a.profitem`(SharedHome)에서 id·동네·카드 요약의 해시(`ffc`, 같이 사는 사람 줄은 빼고 해시만 저장)를 읽는다. 저장된 글과 해시·`FF_RULES`가 같으면 다시 열지 않고, 새 글·바뀐 글만 3초 간격 한 번씩 연다(`FF_MAX_FETCH` 120). 403/429면 멈추고 run_source가 이전 글을 유지. 80km 밖 동네는 열지 않는다. 상세의 라벨(`Home type`…`Security bond`, `Bedroom N`마다 방)을 읽어 첫 방 기준으로 금액·방 종류·빌·본드·최소 거주를 정하고, 성별 태그는 `Flatmate Preferences`의 Gender만 쓴다. Occupants 블록·About occupants·원하는 나이는 읽지 않고, 소개 글에서 성적 지향·대명사·나이가 든 문장은 `ff_clean`이 뺀다(안전한 쪽으로 과하게). 게시일이 없어 `seen`(처음 본 날)을 `posted`로 쓰고, 화면은 `h.cur`로 '첫 확인'이라 표시하며 오래됨·나갔을 수 있음 처리를 하지 않는다(목록에 없으면 다음 날 빠지므로). 재게시 합치기는 하지 않는다(글마다 id). 사진(`ff_images`)은 '비슷한 매물' 위의 hero 갤러리 해시만, 장수가 'View N photos'와 같고 첫 장이 og:image일 때만. 12장까지 `img`, 원래 장수는 `imgN`. 화면은 `assets.flatmatefinders.com.au/images/<32hex>`만 허용하고 `?optimize=low&width=480/1200`으로 줄여 받는다.
- 원문 사진(`hb_images`): 호주바다 글 페이지의 데이터에서 그 글 객체의 `imageURLs`만 쓴다. 조건 셋이 모두 맞아야 한다 — 목록이 이 글의 `id`로 끝나는 객체 안에 있음(사이에 다른 `id` 없음), 모든 사진이 올린 사람(`userId`) 폴더의 업로드, ld+json이 밝힌 대표 사진이 목록에 있음. 하나라도 어긋나거나 읽을 수 없는 항목이 있으면 사진 없음. 최대 12장, 레코드의 `img`. 화면(`66-photos.js`)은 Firebase Storage `listings/` 주소만 그리고(`PH_RE`), `referrerpolicy=no-referrer`, 상세에서만 불러온다(lazy). 못 불러온 사진은 숨기고, 모두 실패하면 원문 링크. 크게 보기는 scroll-snap 슬라이드, Esc·좌우 화살표, 포커스 가둠. 새 글·수정된 글부터 붙는다(기존 글을 다시 받지 않음).
- Adzuna(`src_adzuna`) — **쓰지 않음**: 가입하면 시험 요청 25번만 주고, 계속 쓰려면 카드 등록·유료 플랜이 필요하다(2026-12-11 확인). Secrets를 넣지 않아 꺼져 있고 출처 목록에도 나오지 않는다. 켤 경우의 동작: 공식 API `api.adzuna.com/v1/api/jobs/au/search`, GitHub Secrets의 `ADZUNA_APP_ID`·`ADZUNA_APP_KEY`가 있을 때만. 워홀 직종 검색 3개 × 최대 3페이지(50건), 멜버른 40km, 30일 이내, 요청 사이 2초, 재시도 없음(요청 URL에 키가 있어 오류에 URL을 남기지 않음). 급여는 광고에 적힌 값만(`salary_is_predicted`=0). 직접 읽는 게시판과 제목·회사가 같은 Adzuna 공고는 뺀다. 화면: 목록·상세의 공고마다 'Adzuna' 링크(116×24px, adzuna.com.au), 직무 카드 미리보기에서는 빼고 개수에만 넣는다. 키가 없으면 `sources`에 넣지 않는다. 설정은 `docs/ADZUNA_SETUP.md`.
- 호주바다는 정기 실행(schedule)에서만 받는다. 수동 실행(Run workflow)은 `HOJUBADA=0`이라 건너뛰고 그날 받은 글을 유지한다(하루 한 번 조건).
- SEEK·Indeed·Workforce Australia·부동산 포털은 자동 수집하지 않고 링크만 둔다(자동 접속 차단 또는 robots.txt 금지).
- 위치는 글의 동네 이름을 OpenStreetMap Nominatim으로 동네 중심 좌표로 바꾼다(초당 1회, 캐시). 구글지도로 대조한 가게 35곳과 연결된 공고만 가게 좌표를 쓴다. "Melbourne"·"멜번"처럼 시 단위 위치는 품질 `city`로 두고 지도 핀에서 뺀다(목록과 '동네 미기재만' 토글에만). 호주바다 지역 칸 '멜번 CBD'(160건 중 다른 동네를 적은 글 5건)나 제목·본문 앞부분의 CBD·시티("시티까지", "시티 근처" 같은 표현은 제외)는 CBD(`suburb`)로 올리고 `area`를 `Melbourne CBD`로 바꾼다.
- 글 속 개인 이메일·전화·카톡 ID는 지운다. 사진은 가져오지 않는다. 같은 게시자의 재게시 글은 최신 글 하나로 합치고 횟수만 표시한다.
- 규칙(태그·경고·방 종류)은 `RULES`/`HOME_RULES` 버전을 올리면, 바뀌지 않은 글은 다시 내려받지 않고 저장된 제목·앞부분으로 다시 판단한다(공고는 직종, 집은 입주 조건·경고. 전문에서 찾은 경고는 유지). 새 글·수정된 글은 전문으로 판단한다.
- 집 입주 조건(`home_terms`): 본드(N주·N개월·금액, 키 디파짓 제외), 렌트 내는 주기(N주 페이), 노티스(N주·N일), 최소 거주(N개월·N주, '세달' 같은 한글 숫자 포함)를 `terms`에, 근거 문장을 `ev['t:…']`에 둔다. 경고: `bond_high`(5주 이상·2개월 이상·한 달 치 렌트 초과 금액, 주 $900 이하), `advance_high`(3주 이상 선불), `no_inspect`(인스펙션 불가·선입금·디파짓 먼저·사진만 보고 계약·해외에 있어 열쇠). 주 렌트 환산(`weekly_price`)과 매물 제외 규칙(`NOT_HOME`: 상가·창고 임대·가게 양도·계약 완료, `HOME_SEEK_BODY`: 방 구하는 글)은 캐시된 글에도 매번 다시 적용한다. "270,280"처럼 방 두 개 금액을 쉼표로 적은 경우는 작은 값, "주 $290"처럼 주 단위가 명시되면 그 값을 쓴다.

## 지도 엔진

- 카메라 `{lat, lon, z}`를 직접 관리하고 Web Mercator(256px 타일)로 화면 좌표를 계산한다.
- 구글 임베드 iframe을 화면보다 넓게(사방 여백 `pad`) 띄우고 `translate/scale` 변환만으로 이동·확대한다. 화면이 프레임 밖으로 나가거나 정수 줌이 바뀌면 새 프레임을 불러와 `load` 1초 뒤 페이드인, 이전 프레임은 제거한다.
- **프레임 면적 상한 1.9MP.** 3.5MP 프레임에서는 구글이 확대 타일을 그리지 않아 회색으로 남는 것을 확인했다(2026.12.9).
- 관성: 손을 떼기 전 100ms의 이동으로 속도를 구하고 2.2px/ms로 제한, 프레임당 0.92 감쇠. 휠은 누적 40 이상에서 한 단계, 줌 범위 11–19.
- 표시는 `setMarkers([{id, lat, lon, html, cls, label, ax, ay}])`로 통째로 바꾼다. 정수 줌이 바뀌면(90ms 디바운스) `onMapZoom()`이 다시 묶는다. 화면에서 라벨 폭 기준으로 겹칠 동네 묶음은 하나로 합치고(큰 묶음 위치 유지, 이중 테두리 `.pin.mg`, id `m:`), 누르면 그 동네들에 맞춰 확대해 다시 나뉜다. 공고·매물은 가게 또는 동네 좌표(소수 셋째 자리)로 묶어 숫자(공고 수) 또는 `$중앙값 · 개수`(매물)를 보여 준다. 묶음을 누르면 그 동네로 목록을 거르고, 한 건이면 바로 상세를 연다.
- 첫 화면은 시티 반경 12km 안 표시에 맞추고, 필터·'전체 보기'는 해당 표시 전부에 맞춘다.
- 미리보기 환경(claude.ai 아티팩트)은 외부 iframe을 막으므로 안내 카드와 GitHub Pages 링크를 띄운다.

## 계정·동기화·같이 관리

- 설정: `src/js/05-config.js`의 `SB={url,key,signup}`. 비어 있으면 로그인 칸 대신 '이 기기에만 저장 중'과 백업 버튼만 보인다. 로그인은 GitHub 페이지(`CAN`)에서만.
- 구글 로그인(PKCE, 라이브러리 없음): 64자 무작위 verifier를 `mwh.pkce`에 두고 SHA-256(base64url) challenge로 `/auth/v1/authorize?provider=google&redirect_to=<페이지 주소>&code_challenge_method=s256`. 돌아온 `?code=`를 `POST /auth/v1/token?grant_type=pkce`{auth_code, code_verifier}로 세션과 바꾸고 주소에서 지운다(토큰이 주소창·해시에 남지 않아 해시 라우터와 안 부딪힘). verifier는 15분 지나면 버린다.
- 이메일 코드(예비): `POST /auth/v1/otp`(`create_user`=signup) → `POST /auth/v1/verify`(type email).
- 세션 `mwh.sb`{at, rt, exp, email, uid, name}, 만료 1분 전 `grant_type=refresh_token`으로 갱신, 401이면 한 번 갱신 후 재시도.
- 개인 행: `user_state(user_id pk, data)` — `data`={app, v:2, saved, del, hide, check, checkT, checkU, todo, alerts}. 숨긴 글(hide)과 알림 읽음(alerts={read, picks}: 공고·추천 id 문자열, 각각 최근 500·200개)은 개인 행에만.
- 같이 관리: `spaces`(초대 코드) · `space_members`(한 사람 한 공간, 이름 1~20자) · `space_state`(rev, data={saved, del, check, checkT, todo}) · `space_log`. 만들기·참여·새 코드·나가기는 security definer 함수(`create_space`, `join_space` 두 명까지, `new_invite_code`, `leave_space` 마지막 사람이 나가면 공간 삭제)로만. RLS는 `is_member()`로 자기 공간만.
- 공유 쓰기: `space_state`를 읽고 병합한 뒤 `PATCH ...&rev=eq.<읽은 rev>`로 rev+1과 함께 쓴다. 그 사이 상대가 썼으면 0행이 돌아오고 다시 읽어 병합(최대 4번). 내용이 같으면 쓰지 않는다.
- 병합: `putSaved()`가 바뀐 항목에 `u`(시각)를, 지운 항목에 `DEL[id]`(시각)를 남긴다. `mergeState()`는 항목마다 더 최근 변경을 고르고, 항목보다 최근의 삭제가 있으면 지운다. 체크리스트는 항목마다 `CHECKT[k]`가 최근인 쪽(예전 데이터는 `checkU` 한 시각을 모든 항목에 씀). 4개월 지난 삭제 기록은 버린다. 서버·파일에서 온 항목은 `cleanItem()`으로 문자열 필드만 남긴다.
- 변경 기록: `putSaved()`가 직전 사본(`PREVS`)과 비교해 `logDiff()` → 항목 `{i, at, item, title, kind, act(add·del·status·memo·date·insp·check·uncheck), from, to, by, u}`를 `mwh.log`(600개)에. 아직 안 올린 같은 사람·같은 항목·같은 종류는 묶는다(상태·일정 2분, 메모 1분, 인스펙션 5분; 처음 값으로 돌아오면 지움). 서버에서 합쳐진 변경은 기록하지 않는다(상대의 기록은 `space_log`에서 옴). 체크리스트는 `setCheck()`.
- 기록 올리기: 공간에 있을 때만 `space_log`에 id 기준 중복 무시로 올리고(메모는 마지막 수정 1분 뒤), 최근 300개를 받아 id로 합친다. 서버에서 온 기록은 `cleanLog()`로 알려진 종류·문자열만 남기고 화면에는 모두 `esc()`.
- 채용 알림(`src/js/69-alerts.js`): 로그인한 계정 것만. `alertUid()`가 비면(로그인 안 됨·`SB_ON` 꺼짐) 배지를 숨기고, 벨 대화상자는 `.ja-out`으로 필터·검색·수집 상태를 감추고 `alertLoginHTML()`(Google·이메일 코드, 미리보기 창이면 GitHub 페이지 링크)만 보인다. 상태는 `mwh.job-alerts.v1.<uid>`에 계정별로, 예전 익명 키 `mwh.job-alerts.v1`은 지운다. 새 계정은 지금 목록을 기준선으로 시작(알림 폭주 없음). 읽으면 `alertsRead`가 `read`·`readPicks`에 더하고 동기화, 다른 기기의 읽음은 `mergeAlertSync`가 합쳐 안 읽음에서 빼고 나중에 새로 보여도 다시 알리지 않는다. 로그인·로그아웃 때 `renderAcct`가 계정이 바뀐 것을 보고 `collectJobAlerts`를 다시 부른다. '계정과 서버 기록 삭제'는 이 기기의 그 계정 알림도 지운다.
- 상단 계정 버튼: 알림 종 오른쪽. 로그인 전에는 사람 아이콘, 로그인 후에는 이름 첫 글자와 동기화 점(초록=정상, 노랑=실패). 누르면 작은 메뉴: 로그인 전 Google 로그인·이메일 코드, 로그인 후 이메일·마지막 동기화·같이 관리 상대·지금 동기화·같이 관리·변경 기록(`#me/acct`로 이동)·로그아웃. 바깥을 누르거나 Esc로 닫힘.
- 화면: '내 이력서'의 계정 칸(로그인 → 같이 관리 시작/코드로 참여 → 멤버·초대 코드·최근 변경 8건·이름 바꾸기·나가기), 지원 현황 카드에 마지막 변경 한 줄(같이 관리 중일 때), 메모 편집기 아래 '변경 기록'(이전 메모 보기), 준비·2주 플랜 항목에 체크한 사람.
- 동기화 시점: 로그인 직후, 페이지 열 때, 변경 1.5초 뒤, 다시 화면에 돌아올 때(30초 간격), 같이 관리 중이고 화면이 켜져 있으면 2분마다. 순서는 공간 확인 → 개인 행 병합 → 공유 상태 병합·쓰기 → 기록 → 개인 행 올리기.
- 백업 파일: 같은 `data` 형식에 `log`를 더한 JSON. 불러오면 같은 병합 규칙으로 합친다.

## 앱 설치 (PWA)

- `manifest.webmanifest`(id `./`, standalone, 시작 `./#jobs`, 바로가기 잡·부동산·지원 현황, `launch_handler` focus-existing), `icons/`(192·512·애플 180, 핀이 가운데 60% 안이라 maskable로도 씀, `qr-app.svg`), `sw.js`(같은 출처 GET만, 네트워크 우선 → 실패하면 캐시, 파일당 한 벌, 캐시 `mwh-v2`). 지도·글꼴은 캐시하지 않는다.
- '앱 다운로드' 버튼: 헤더(휴대폰은 '앱 받기'), 하단 카드, 가이드 맨 위 카드. 크롬·엣지·삼성 인터넷에서 `beforeinstallprompt`가 오면 버튼 한 번으로 브라우저 설치 창을 띄운다. 그렇지 않으면 기기별 설치 시트(`src/js/65-install.js`)를 연다.
- 설치 시트: 탭 아이폰·아이패드 / 안드로이드 / PC·맥, 지금 기기를 자동 선택. 아이폰은 사파리 화면을 본뜬 그림 3단계(⋯ → 공유 → 홈 화면에 추가 → '웹 앱으로 열기' 켜고 추가)와 '사파리는 7일 넘게 안 열면 기록이 지워질 수 있다'는 안내. 아이폰은 사파리와 설치한 앱의 저장 공간이 따로라, 저장한 기록이 있으면 '백업 파일 받기'를 먼저 권한다. PC에서는 QR(`?install=1`)로 휴대폰에서 바로 시트를 연다.
- 인앱 브라우저(카카오톡·인스타그램·페이스북·라인·네이버·다음): 설치 불가 안내와 '기본 브라우저로 열기' — 안드로이드는 `intent://…;package=com.android.chrome`, 아이폰 카카오톡은 `kakaotalk://web/openExternal`(비공식이지만 널리 쓰임), 라인은 `openExternalBrowser=1`. 없으면 메뉴 위치 안내와 링크 복사.
- 하단 카드는 페이지를 연 지 4초 뒤 한 번. 닫으면 2주(아이폰은 방법을 본 뒤 1주) 쉬고, 설치되면(`appinstalled`) 다시 띄우지 않는다(`mwh.inst`). 앱으로 실행 중이면 헤더 버튼을 숨기고 가이드 카드는 '다른 기기 설치 방법'이 된다.
- 아이폰: 16px보다 작은 입력칸에 포커스가 가면 화면이 확대되므로 iOS에서만 viewport에 `maximum-scale=1`(iOS는 손가락 확대는 그대로 허용). 반쯤 열린 목록 시트는 넘치는 부분을 잘라 페이지 자체가 스크롤되지 않게 한다(`html`·`.panel` overflow hidden). 가로 모드 노치는 `env(safe-area-inset-*)`.
- 테스트: localhost에서만 `?uatest=ios|kakao|insta|android|samsung|mac|firefox`로 기기별 시트를 볼 수 있다.

## 편의 기능

- 지원 현황(`src/js/68-track.js`): 저장한 항목마다 메모(1000자), 다음 일정(면접·트라이얼·인스펙션·연락·서류 마감·입주·기타, 날짜, 선택 시간). 상세의 '내 진행 상태'와 지원 현황의 연필 버튼에서 고친다. 맨 위 '다가오는 일정'(이틀 지난 것까지), '내 이력서' 맨 위 바로 가기(`#me/track`).
- 캘린더: `.ics`(멜버른 시간 `TZID=Australia/Melbourne`+VTIMEZONE, 시간이 없으면 종일, 2시간 전 알림, 75바이트 줄 접기)와 구글 캘린더 링크(`ctz=Australia/Melbourne`). 아티팩트 미리보기에서는 파일 저장이 안 되므로 구글 링크만.
- 직접 추가: 지원 현황의 '+ 직접 추가' — 공고/집, 제목, 업체·동네, 링크(https만), 상태, 메모. id는 `m:…`.
- 관심 없음: 상세에서 숨기면 목록·지도에서 빠지고, '숨긴 글' 토글로만 보인다(`HIDE[id]`=숨긴 시각, 다시 보이면 음수 시각).
- 지난 방문 후 새 글: 페이지가 뒤로 갈 때 본 글 id를 `mwh.seen`에 남기고, 다음에 열면 그 뒤 들어온 글에 '새 글' 배지와 요약 칸 '지난 방문 후 새 글'(누르면 그것만).
- 오래된 글: 공고·매물 모두 30일(`OLD_D`)이 지나면 기본으로 숨기고('30일 지난 글 포함' 토글), 저장한 글은 항상 보인다. 21일(`STALE_D`)이 지나면 '마감됐을 수 있음'·'나갔을 수 있음'. 숨긴 글은 흐리게.
- 처음 워홀 필터: '경력·전문직 빼기'(`FJ.lvl`, `mwh.whv`, 기본 켜짐) — 관리·전문직 분류, 경력 태그, 시민권·영주권 요건, Employment Hero 경력 단계 Mid-level Senior·Director·Executive.
- 시세보다 많이 쌈(`price_low`, 화면에서 계산): 독방·마스터룸만, 시티 직선거리 5km 안·5~15km·15km 밖 구간별 중간값(10건 이상)의 55% 미만. 쉐어룸·거실은 1인·방 단위 금액이 섞여 빼었다.
- 인스펙션 체크: 저장한 집의 메모 편집기 아래 10항목, `saved[id].ck`에 '0'/'1' 문자열(동기화·백업 포함). 지원 현황에 '점검 n/10'.
- 집 비교표: 지원 현황의 집 카드에서 2개 이상이면 '비교표' — 가로 스크롤 표, 첫 열 고정, 가장 싼 렌트 초록.
- 집 가이드(`#guide/house`, `section[data-gpart=house]`): 길게 읽히지 않도록 요약 → 단계 → 자세히 순서로 쌓는다. 핵심 숫자 카드 6개(`.gkey`, 각 단계로 링크) → 7단계 아코디언(`details.gst#g-<id>`: abroad·budget·ask·inspect·rent·movein·live). 단계의 `data-hs`에 그 단계의 `HSTEPS` 키(체크는 `CHECK`의 `hs1~hs9`, 가이드 안으로 가는 링크는 빼고 그림)를 두고, 계약 단계(`data-sg`)는 서명 전 `SIGN`도 센다. 요약 줄에 n/m·'완료', 남은 첫 단계에 '다음'. 규정은 `details.fx`(이름 + 한 줄 규칙, 펼치면 항목과 출처 링크), 계약 형태 네 가지는 `details.gtype` 카드(루밍하우스 규칙은 여기 한곳에 모음), 끝에 상담 전화(`tel:`)와 용어 풀이. 렌트 계산(세금 15% 가정, 실수령 30%·40%), 동네별 시세(최근 30일, 4건 이상 동네, 3km 안 공고 수, 처음 8곳만 보이고 '더 보기'), 단기 가능·동네·예산 버튼은 해당 필터로 부동산 지도를 연다. 문의 문구(`home`·`homeEn`)는 3단계, '집 볼 때 물어볼 것'(`homeQ`)은 4단계에 `[data-tpls]`로 그린다.
- 준비·2주 플랜(`src/js/62-plan.js`, 예전 '준비' 화면을 합침): 탭 네 개(`#plan` 하루 일정, `#plan/mine` 내 할 일, `#plan/zones` 동네 지도, `#plan/tips` 전략·동행, `.gbar.ptabs` sticky; 라우터는 `planOpen(id)`, `#plan/d3`은 그날을 펼침). 상태는 `PLAN_TAB`·`PLAN_F`(all·left·pair, 메모리만)이고, 다시 그릴 때 펼친 날과 날짜 띠 스크롤을 지킨다.
  - 일정 `TRIP`: 날마다 `ic`(아이콘 `PICON`), `g`(접혀도 보이는 목표), `f`(오전·오후·저녁 흐름), `z`(동네), `ph`(사진 키). 항목은 `PREP`과 같은 형식이고 문자열은 같은 키의 준비·집 가이드 항목을 그대로 쓴다(`tripRow`). `comp`(동행 준비)는 `opt`, `after`(일 시작한 뒤)·`leave`(떠나기 전)는 `later`라 2주 진행률에 넣지 않는다(날짜 띠에서는 점선, '2주 뒤'). `PHASES`가 날을 여섯 단계로 묶고 단계별 개수를 단다(`opt`만 빼므로 '2주 뒤' 단계는 자기 항목을 센다). 같은 키는 한 번만 나온다. 도착 14일째부터 '지금'은 남은 일이 있는 `later` 날.
  - 누가 하는지: `WHO_ME`(본인: 여권·서명), `WHO_PAIR`(같이) → `li.w-me`/`li.w-pair`와 배지. 체크한 항목은 `li.ok`. 보기 필터는 CSS(`.pdays[data-f]`, `:has()`)로 숨기고 '동행이 도울 일'은 모든 날을 펼친다.
  - 날짜: `mwh.arrive`(준비와 공유, 이 기기만). `VICPH`(2027 빅토리아 공휴일), `PLAN_EV`(개강)를 도착 7일 전~12일 뒤에서 보여 주고, 주말·공휴일인 날에 `bank` 항목이 있으면 노란 경고를 단다. '지금/오늘/다음' 표시는 `planNowId`(날짜가 없으면 처음 남은 날).
  - 내 할 일: `TODO`={items:{id:{t,g,n,d,o,u}}, del:{id:시각}}를 `mwh.todo`에 저장. 사람마다의 목록이라 사이트 코드에 넣지 않는다. 동기화는 개인 행과 같이 관리 공유 상태 둘 다(`todo`), 병합은 `mergeTodo`가 항목마다 새 변경이 이기고 더 새 삭제가 지운다(삭제 표시는 4개월). 붙여넣기는 `todoParse`(`- [ ]`·`[x]`·`☐` 줄 = 할 일, 그 아래 `- ` 줄 = 설명, 나머지 줄 = 그룹)이고 같은 그룹·제목은 건너뛴다. 글은 모두 `esc()`로만 그린다.
  - 동네: `ZONES`(영문 동네 이름 `x.area` 목록)로 `zoneStat`이 `jobBase`·`homeBase`를 통과한 공고·매물만 센다(지도 기본 필터와 같은 숫자). 버튼은 `planMap`이 필터를 비우고 `FJ/FH.area='z:<id>'`, `areaN`=짧은 이름으로 지도를 연다. 지도 필터는 `areaIs(x,a)`가 마커 묶음(`ckey`)과 동네 묶음(`z:`)을 같이 처리한다. 동네 설명에는 바뀔 수 있는 숫자를 쓰지 않고, 시티 대비 방값 차이는 매번 계산한다. 색은 `.zc-<id>`의 `--zc`(날짜 띠·아이콘·카드 윗선).
  - 사진 `PHOTO`: Wikimedia Commons 사진을 표준 썸네일 크기(500px, 960px — 다른 폭은 거절됨)로 `upload.wikimedia.org`에서 불러오고(`loading=lazy`, CSP `img-src https:`), 사진마다 작가·라이선스 링크를 단다. 링크 `!z:<id>:jobs|homes`·`!ko`(한인 최근 3일)·`!cat:<분야>`·`!short`는 `planGo`. 체크는 `CHECK`라 동기화·같이 관리 기록(`ckTitle`이 `tripTitle`로 이름을 찾음)이 그대로 된다. `prepItemHTML`의 네 번째 인자 `{cls,badge}`는 플랜에서만 쓴다.
- 어려운 말 툴팁(`src/js/63-glossary.js`): 단어와 뜻은 가이드의 '모르는 말 풀이'(`.gwords dt/dd`)에서 읽는다. dt 글자('·'로 나눔)와 `data-also`('|'로 나눔)가 찾는 말. 한글 단어는 조사(은·는·에·의…)만 붙을 수 있고 다른 글자로 이어지면(빌려, 체크리스트, 슈퍼마켓) 표시하지 않는다(lookbehind 없이 앞 글자를 캡처). `#v-guide`·`#v-plan`을 MutationObserver로 보고 항목·문단(`li,p,td,dd,figcaption,summary,.gst-s`)마다 첫 등장만 `button.tt`로 감싼다. 링크·버튼·제목·`.gwords`·`.gnote`·`#planMine`(내 할 일)은 건너뛴다. 툴팁은 하나(`#gtip`, role=tooltip, fixed): 마우스는 hover(120ms), 키보드는 focus-visible, 터치는 탭으로 열고 다시 탭·바깥 탭·Esc·스크롤·화면 이동에 닫는다. 클릭은 capture 단계에서 막아 label 체크·summary 접힘이 일어나지 않는다.
- 도착·생활 가이드(`#guide/life`, `section[data-gpart=life]`): 숫자 카드 6개 → 6단계(`lphone`·`lbank`·`ldocs`·`lhdocs`·`lhealth`·`lsos`) → 말 풀이(`lwords`). 서류 표는 `table.stack`에 `data-l`을 직접 달아 휴대폰에서 라벨-값으로 쌓인다. 단계 체크(`data-hs`)는 준비 항목 `phone`·`bank`·`tfn`·`super`·`pv_ins`·`pa_gp`·`pa_sos`·`pa_transit`. 일·집 가이드는 서류를 여기로 링크한다(`#guide/ldocs`·`#guide/lhdocs`).
- 준비 항목 데이터(`src/js/61-prep.js`): 자기 화면은 없다. `PREP`(항목 `[키, 제목, 설명, [[링크, 이름]…], 실전 팁]`, 집 항목은 `HSTEPS`의 `hs1~hs9`)을 준비·2주 플랜과 가이드 단계 체크가 같이 쓴다. 체크는 `CHECK`(동기화됨), 도착일은 `mwh.arrive`(이 기기만). 공식 항목은 모두 출처 링크(2026-12-13 확인), 조언은 '실전 팁' 표시. 예전 `#prep`·`#guide/week1`은 `#plan`으로, `#prep/<단계>`는 그 단계의 날(pre·d1·after·d3·leave)로 보낸다.
- 데이터 점검(`scripts/qa.py`): 워크플로에서 수집 직후 실행. 심각(`pii`·`ff_private`·`bad_photo`·`bad_url`·`dup_id`·`too_few`)이면 `jobs.json`·`homes.json`·`hb_seen.json`을 되돌리고 `qa.json`만 올린 뒤 실패로 끝냄. 경고는 `qa.json`에 남기고 '출처' 화면 맨 위 카드에 표시. 보고서에는 글 id만 넣고 문제 문장은 넣지 않는다.
- 게시 기간이 끝난 글(`until` 지남)은 다음 수집 전이라도 목록에서 숨긴다(저장한 글은 남김). 주 $100 미만으로 계산된 집은 '금액 표기 확인 필요' 경고.
- 새 데이터 확인: 목록 개수 옆 새로고침 버튼(바로 확인), 앱으로 돌아올 때(30분 간격), 인터넷이 다시 연결될 때. 오프라인이면 개수 줄에 '오프라인 · 저장된 데이터'.

## 컴포넌트

- **잡 / 부동산 토글**: 앱 바 가운데 알약 세그먼트, 각 탭에 개수. URL은 `#jobs`, `#homes`, 상세는 `#jobs/<id>`, `#homes/<id>`, 가게는 `#jobs/p:<id>`.
- **칩 줄**(`.cbar`): 가로 스크롤. `.chips`는 칩 너비만큼만(`width:max-content; max-width:100%`) 터치를 받고 `touch-action:pan-x`라 휴대폰에서 손가락으로 넘긴다(옆 빈 곳은 지도가 끌림, 스크롤바는 숨김). 넘치는 쪽만 가장자리가 흐려지고(mask) 데스크톱에서는 그쪽에 원형 화살표 버튼이 생긴다(터치 기기는 숨김). 세로 휠도 가로로 넘긴다. 선택한 칩은 보이는 곳으로 스크롤.
- **한인/현지 토글**(`#kseg`): 전체 · 한인 잡(호주바다 한국어 공고) · 현지 잡(영어 공고), 각 개수 표시, 선택은 `mwh.src`에 저장.
- **출처 줄**(`#srcline`): 요약 타일 아래 한 줄로 지금 목록의 출처와 수집 시각, 출처 페이지 링크.
- **목록 끝 '다른 사이트에서 더 찾기'**: 현재 직종·직무·검색어로 SEEK·Backpacker Job Board 카테고리·Indeed 검색 링크와 페이스북 그룹 검색(로그인 필요·사기 주의). 부동산은 Flatmates·realestate·Domain.
- **목록 필터**(`#fsel`): 정렬, 고용 형태(`FJ.type`: part·full·contract), 토글 알약(`.ftog`) — 관리·전문직 빼기(`FJ.lvl`, `mwh.lvl`에 저장: 분류 `pro` 또는 제목의 senior 태그), 45일 지난 글 포함(`FJ.old`, 기본 숨김, 저장한 공고 보기에서는 무시), 동네 미기재만(`noloc`). 앞의 둘과 고용 형태는 `jobBase()`로 묶여 칩·한인/현지 토글의 개수에도 반영된다.
- **직종 분류**(수집기 `CATS`, 제목 먼저·본문 앞 500자 다음): 업종(주방·카페·홀·호텔·청소·뷰티·리테일·이벤트·디자인) → 케어·기술·물류 → 관리·전문직(manager·director·specialist 등) → 사무·고객응대 순서라 "Cafe Manager"는 카페, "Marketing Manager"는 관리·전문직이다. 고객 응대 제목(customer service/experience 등)은 매니저가 아니면 사무·고객응대.
- **칩**: 잡은 직종(카페·홀·주방·리테일·호텔·청소·뷰티·피트니스·이벤트·공연·전시·사무·고객응대·디자인·콘텐츠·물류·케어·기술·관리·전문직) + "구글지도 대조 가게", 부동산은 방 종류(독방·마스터룸·쉐어룸·거실·집 전체·테이크오버).
- **요약 타일 3개**: 잡은 최근 3일 새 공고 / 내 조건에 맞음 / 저장, 부동산은 최근 7일 / 빌 포함 / 저장. 누르면 필터 토글(`aria-pressed`).
- **목록 항목**: 공고는 제목 · 업체 · 동네 · 거리 / 급여 · 형태 · 경과일 / 출처·경고·핵심 태그 배지, 맞춤 점수 배지. 매물은 주 렌트(월세·2주 금액은 주 단위로 환산 표기) · 방 종류 / 제목 / 동네 · 입주일 / 경고·조건 배지.
- **공고 상세**: 원형 액션(원문·지원, 저장, 경로, 지원 문구 복사, 공유), 내 조건과 비교(점수·막대·이유와 근거 문장), 공고 내용(급여·형태·위치 정밀도), 경고 상자(공식 근거 링크), 조건별 근거 문장, 연결된 가게 카드, 진행 상태(관심·지원함·면접·합격·보류).
- **매물 상세**: 맨 아래 '출처' 블록(게시판, 원문 URL, 게시일·재게시, 수집 시각, 금액 칸 → 주 환산식, 위치 정밀도). 주 렌트와 원래 금액 표기, 조건과 근거 문장, 위험 표시(본드·선불 렌트 한도, 보기 전 입금), 같은 동네·같은 방 종류 시세 비교(3건 이상일 때), 저장한 일터까지 거리·경로, 계약 전 확인 목록, 진행 상태(관심·연락함·인스펙션·계약·보류).
- **배지 의미**: 초록 = 구인 중·빌 포함, 파랑 = 잘 맞음·공식 포털, 회색 = 조건·형태, 노랑 = 조건 확인·위험 표시, 주황 = 경력직·시민권 요건, 빨강 = 마감, 검정 = 내 진행 상태.
- **내 이력서**: 파일 놓기 영역(PDF·Word·텍스트, pdf.js 4.10.38은 필요할 때만 불러옴), 붙여 넣기, 찾은 항목 체크박스(이력서 문장 표시), 언어·원하는 직종·사는 곳·거리, 저장한 공고·가게·집 진행 현황.
- **직무 찾기**(`#guide/roles`, 분야는 `#guide/roles-<k>`): 다섯 분야 카드. 세부 직무 알약(공고 제목 정규식으로 센 수, 0건은 비활성) → 누르면 `FJ.role` 필터로 잡 지도로 이동, 활성 필터 칩 '직무: …'. 시작 시급 요약은 시간당 숫자가 3건 이상일 때만, 연봉·일당·주급 표기는 제외하고 최저시급($26.44) 미만 건수를 따로 적는다. 채용하는 곳(공식 페이지, 확인 날짜)과 Fair Work 어워드 요약 링크 — 실제 적용 어워드는 고용주 업종에 따라 다르다고 명시. 내 이력서 페이지에는 분야 추천 목록(이력서 기술과 원하는 직종으로 정렬), 맞춤 점수에는 '관련 직무 분야' +6.
- **워홀 가이드**: 맨 위 '일 구하기 / 집 구하기 / 도착·생활' 탭(`#gseg`, 감싼 `.gbar`가 sticky, 위에 붙으면 `.stuck` 그림자 — `#gsent` 관찰), 한 번에 한쪽만 보인다. 글 폭은 920px까지. `#guide/<id>`는 `#g-<id>`가 든 탭을 보이고, 접힌 단계 안이면 펼친 뒤 그 위치로 스크롤한다. 접힌 것이 겹쳐 있으면(직무 카드 안 등) 바깥부터 모두 펼친다. `#guide/work`·`#guide/house`는 탭만 바꾸고, 화면이 이미 그 탭 시작보다 아래면 탭 맨 위로, 아무 id 없이 부동산 화면에서 열면 집 구하기 탭. 같은 링크를 다시 눌러도 다시 펼치고 스크롤한다. 단계(`details.gst`)는 탭마다 하나만 열린다(캡처 단계 `toggle`). 머리를 눌러 연 단계가 탭 바 뒤에 가려지면 그 단계 맨 위로 맞춘다. 각 단계 끝에 JS가 '다음 단계: 제목 →'(지금 단계 닫고 다음 단계 열기)와 '접기'를 붙인다(`gstFoot`). 모바일(≤560px) 숫자 카드는 한 장 안의 줄 목록(숫자 | 이름·설명).
  - 일 구하기(`section[data-gpart=work]`): 숫자 카드 6개 → 5단계(`roles`·`pay`·`apply`·`rules`·`onjob`). 직무 카드(`details.role`)는 이름·공고 수·한 줄 설명만 보이고 누르면 펼친다. 공고 경고(`FLAGL`)는 2단계에 `details.fx`로(찾는 말 | 표시 이름, 펼치면 확인할 것과 근거), 집 경고(`HFLAGL`)는 집 구하기 3단계(`#hflagRows`). 체크가 있는 단계의 `data-hs`는 `PREP` 키(`resume track` / `tfn pw_pay rsa` / `super pw_slip pw_8547 pw_2nd`) — `gstRow`가 `hs`로 시작하면 `HSTEPS`, 아니면 `PREP` 항목을 그린다. '다음' 표시는 집 구하기 단계에만. 끝에 Fair Work·TIS 전화와 용어 풀이(`#g-wwords`). 지원 문구는 3단계(`#g-tpl`). 집 구하기: 위 '집 가이드'. 앱 설치 카드(`.instcard`)는 가이드 맨 아래.

## 상태 표시

- 시각은 모두 `Intl.DateTimeFormat(timeZone:'Australia/Melbourne')`로 계산한다(업데이트 시각, 경과일, 가게 영업 상태).
- 공고 경과일은 실행 시점 기준으로 다시 계산한다. 게시 기간이 지난 공고는 수집 단계에서 뺀다.
- 저장·진행 상태·조건은 브라우저 `localStorage`(`mwh.saved`, `mwh.profile`, `mwh.check`)에만 둔다.

## 접근성

- 모든 아이콘 버튼에 `aria-label`, 토글은 `aria-pressed`, 현재 탭은 `aria-current="page"`.
- 포커스 링 2px `info`, 지도 포커스는 안쪽 3px 링.
- 터치 환경에서 탭 대상 44px.
- `prefers-reduced-motion`에서 전환 효과 제거.
- 색만으로 구분하지 않는다: 구인·영업 상태는 항상 글자와 함께 쓴다.
