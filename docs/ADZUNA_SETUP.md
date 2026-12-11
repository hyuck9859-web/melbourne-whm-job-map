# Adzuna 공고 켜기 (무료, 한 번만)

Adzuna는 여러 구인 사이트의 공고를 모아 보여 주는 곳이고, 공식 API를 무료 키로 쓸 수 있습니다. 키를 한 번 넣어 두면 매일 아침 자동 수집 때 멜버른의 워홀 직종 공고(카페·홀·주방·리테일·청소·창고·리셉션·이벤트)를 같이 받아 옵니다.

- 비용: 가입할 때 결제 정보를 받지 않습니다. 무료 키로만 쓰므로 요금이 청구될 수 없습니다.
- 사용량: 하루 최대 9번 요청합니다(검색 3개 × 최대 3페이지).
  - Adzuna 약관은 무료 키를 'API 평가용'이라고 하고, 한도는 계정 화면에서 보여 줍니다.
  - 한도에 걸리면 그날 수집만 실패하고, 전날 받은 Adzuna 공고는 그대로 남습니다.
- 약관 지키기:
  - 개인 구직과 공고 게시는 허용된 용도입니다.
  - 화면에 보이는 공고마다 'Adzuna' 표시(116×23px 이상)와 adzuna.com.au 링크를 붙입니다.
  - 지원 링크는 Adzuna를 거쳐 원문으로 갑니다.
  - 공고를 올린 회사 사이트를 자동으로 읽지 않습니다.

## 1. 가입하고 키 받기 (직접)

1. https://developer.adzuna.com/ 에서 가입합니다. 이메일·비밀번호 같은 개인 정보는 본인이 직접 넣습니다.
2. 로그인하면 대시보드에 두 값이 보입니다:
   - **Application ID** (`app_id`)
   - **Application Key** (`app_key`)

## 2. GitHub에 넣기

키는 채팅이나 코드에 붙이지 말고 저장소의 Secrets에만 넣습니다.

**웹에서**
1. 저장소 → Settings → Secrets and variables → Actions → New repository secret
2. `ADZUNA_APP_ID`라는 이름으로 Application ID를 넣습니다.
3. 다시 New repository secret을 눌러, `ADZUNA_APP_KEY`라는 이름으로 Application Key를 넣습니다.

**또는 PowerShell에서** (값을 붙여 넣으라고 물어봅니다)

```powershell
gh secret set ADZUNA_APP_ID --repo hyuck9859-web/melbourne-whm-job-map
```

```powershell
gh secret set ADZUNA_APP_KEY --repo hyuck9859-web/melbourne-whm-job-map
```

## 3. 끝

- 다음 날 아침 자동 실행부터 Adzuna 공고가 들어옵니다.
- 바로 보고 싶다면 Actions → Update jobs and housing → Run workflow를 누릅니다.
  - 수동 실행은 호주바다를 건너뛰고(하루 한 번 조건), 그날 아침에 받은 호주바다 글을 그대로 씁니다.
- 앱의 '출처' 화면에 'Adzuna · 공고 정상 · N건'이 보이면 켜진 것입니다.
- 끄려면 두 Secret을 지우면 됩니다. 다음 실행 때 Adzuna 공고도 데이터에서 빠집니다.
