# 멜버른 워홀 잡 지도

한인 워킹홀리데이 메이커가 멜버른 시티에서 지원할 만한 가게와 **지금 올라온 구인 공고**를 실제 구글 지도 위에 보여주는 단일 HTML 앱.

- 구글 지도를 드래그·휠·핀치로 움직이고, 핀이나 목록을 누르면 장소 상세(구글 평점, 멜버른 시각 기준 영업 상태, 전화, 길찾기, 공고 원문)가 열립니다.
- 공고 23건(손님 응대 20건)은 2026-12-09 [호주바다](https://hojubada.com/jobs/area/melbourne-cbd) 시티 구인글과 '카페·바리스타' 검색에서, 경기장·리조트·미술관은 각 공식 채용 포털에서 그날 확인했습니다. 가게 35곳(카페 4곳 포함)은 모두 구글지도에서 주소·전화·평점·좌표·영업시간을 대조했습니다. 상세는 앱의 '검증 기록' 탭에 있습니다.
- 공고마다 이력(이벤트·게스트 응대 5년, 아트디렉터, RSA, 주 3–4일 희망, 리치먼드 거주) 기준 적합도와 이유를 붙였습니다.
- 채용 여부와 영업시간은 바뀝니다. 지원 전 원문 링크에서 최신 정보를 확인하세요.

- 공개 주소: https://hyuck9859-web.github.io/melbourne-whm-job-map/
- '직무 매칭' 탭에 카페에서 하는 일(올라운더·바리스타·키친핸드·베이커)을 공고 조건과 함께 정리했습니다.

## 파일

- `index.html` — 앱 전체(빌드 없음). GitHub Pages나 로컬 서버로 열면 구글 지도가 표시됩니다.
- `DESIGN.md` — 디자인 시스템과 지도 엔진 설명([DESIGN.md 스펙](https://github.com/google-labs-code/design.md) 형식).

## 로컬에서 보기

```
python -m http.server 8765
```

브라우저에서 http://localhost:8765

## 크레딧

- 디자인 토큰: [Astryx](https://github.com/meta/astryx) 뉴트럴 테마(`@astryxdesign/theme-neutral@0.7.21`, `@astryxdesign/core@0.7.21`) — MIT License, Copyright (c) Meta Platforms, Inc. and affiliates.
- 지도: Google 지도 임베드. 지도 데이터 ©2026 Google.
- 글꼴: Figtree, Noto Sans KR (Google Fonts, SIL OFL).
