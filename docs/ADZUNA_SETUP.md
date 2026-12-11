# Adzuna 공고 (지금은 쓰지 않음)

**2026-12-11 가입해 보니 무료로는 계속 쓸 수 없습니다.**

- 가입하면 'Pending Activation' 상태로 **시험 요청 25번**만 줍니다.
- 계속 쓰려면 카드와 청구 주소를 등록하고 유료 플랜(API Access, 한 달 5,000번·하루 500번)을 골라야 합니다.
- 비용 없이 운영하기로 해서 키를 넣지 않았고, 이 출처는 꺼져 있습니다.
- 시험용 키를 넣으면 매일 9번씩 요청해 3일 안에 25번을 다 쓰고 실패하므로 넣지 마세요.

수집 코드(`scripts/collect.py`의 `src_adzuna`)와 화면 표시('Adzuna' 링크)는 꺼진 채로 남아 있습니다. 나중에 유료 플랜을 쓰기로 하면 아래대로 키를 넣으면 켜집니다.

약관 지키기(켤 경우):
- 개인 구직과 공고 게시는 허용된 용도입니다.
- 화면에 보이는 공고마다 'Adzuna' 표시(116×23px 이상)와 adzuna.com.au 링크를 붙입니다.
- 지원 링크는 Adzuna를 거쳐 원문으로 갑니다.
- 공고를 올린 회사 사이트를 자동으로 읽지 않습니다.

## 1. 가입하고 키 받기 (직접)

1. https://developer.adzuna.com/ 에서 가입하고, 카드를 등록해 유료 플랜을 고릅니다. 이메일·비밀번호 같은 개인 정보는 본인이 직접 넣습니다.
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
