# 구글 로그인 · 같이 관리 켜기 (Supabase, 무료)

켜고 나면 이렇게 됩니다.

- 각자 **자기 구글 계정**으로 로그인합니다. 휴대폰·컴퓨터끼리 지원 현황(저장한 공고·매물, 진행 상태, 메모, 일정)과 체크리스트가 맞춰집니다.
- **같이 관리**: 한 사람이 시작하면 초대 코드(8자리)가 나오고, 다른 사람이 그 코드를 넣으면 둘이 같은 지원 현황과 체크리스트를 씁니다. 한 공간에는 두 명까지 들어옵니다.
- **변경 기록**: 공고마다 '누가 · 언제 · 무엇을'(예: `민 · 12/13 14:20 · 관심 → 지원함`)이 남고, 메모를 고치면 이전 메모도 볼 수 있습니다.
- 이력서 분석 결과와 입국 예정일은 서버로 보내지 않고 각 기기에만 남습니다. 숨긴 글도 각자 따로입니다.

구글 계정이 없거나 구글 로그인이 막혔을 때를 위해 **이메일 코드 로그인**도 남겨 두었습니다(아래 6번, 선택).

순서: Supabase 프로젝트 → 표 만들기 → 구글 클라우드에서 OAuth 클라이언트 → Supabase에 구글 연결 → 주소 허용 → 앱에 연결. 30분쯤 걸립니다.

> **채팅에 붙여 넣으면 안 되는 것**: Supabase `service_role`(또는 `sb_secret_…`) 키, 데이터베이스 비밀번호, 구글 **Client Secret**. 이 값들은 각 사이트의 입력 칸에만 직접 넣으세요.
> **채팅으로 알려 줘도 되는 것**: Supabase Project URL과 `publishable`(또는 `anon`) 키. 처음부터 웹페이지에 들어가도록 만든 공개용 값입니다.

## 1. Supabase 프로젝트 만들기

1. https://supabase.com 에 로그인하고 **New project**를 만듭니다. 지역은 `Sydney (ap-southeast-2)`가 멜버른에서 가깝습니다.
2. 데이터베이스 비밀번호는 비밀번호 관리자에 저장해 두세요. 이 앱에는 필요 없습니다.
3. 프로젝트 화면 주소의 `https://supabase.com/dashboard/project/<여기>` 부분이 프로젝트 ID입니다. 아래에서 `<프로젝트ID>`로 씁니다.

## 2. 표와 권한 만들기

왼쪽 **SQL Editor** → 새 쿼리에 저장소의 [`supabase/setup.sql`](../supabase/setup.sql) 내용을 통째로 붙여 넣고 **Run**을 누릅니다. 'Success'가 나오면 됩니다(다시 실행해도 안전합니다).

이 파일이 하는 일: 사람마다 한 행(`user_state`), 같이 관리 공간·멤버·공유 지원 현황·변경 기록 표, 그리고 **행 수준 보안(RLS)** — 각자 자기 행과 자기가 들어간 공간만 읽고 쓸 수 있고, 공간에는 초대 코드로만, 두 명까지만 들어갑니다.

## 3. 구글 클라우드에서 OAuth 클라이언트 만들기

1. https://console.cloud.google.com 에 본인 구글 계정으로 들어가 새 프로젝트를 만듭니다(이름 예: `melbourne-job-map`).
2. **Google Auth Platform**(예전 이름: *API 및 서비스 → OAuth 동의 화면*)을 엽니다. 처음이면 **시작하기**를 누르고:
   - 앱 이름: `멜버른 워홀 지도` 같은 이름, 사용자 지원 이메일: 본인.
   - 대상(Audience): **외부(External)**.
   - 연락처 이메일: 본인. 동의 후 만들기.
3. **대상(Audience)** 화면에서 게시 상태가 **테스트(Testing)**인지 확인하고, **테스트 사용자 → 사용자 추가**에 두 사람의 Gmail 주소를 넣습니다.
   테스트 상태에서는 여기 적은 계정만 구글 로그인을 끝낼 수 있어서, 둘만 쓰는 앱에 맞습니다. 이메일·이름·프로필 사진만 쓰므로 구글 심사는 필요 없습니다.
4. **클라이언트(Clients) → 클라이언트 만들기**:
   - 애플리케이션 유형: **웹 애플리케이션**
   - 승인된 JavaScript 원본: `https://hyuck9859-web.github.io`
   - 승인된 리디렉션 URI: `https://<프로젝트ID>.supabase.co/auth/v1/callback`
     (정확한 주소는 다음 단계의 Supabase 구글 설정 화면에 *Callback URL*로 나옵니다. 그 값을 복사해 넣으세요.)
5. 만들면 **클라이언트 ID**와 **클라이언트 보안 비밀번호(Client Secret)**가 나옵니다. 창을 닫지 말고 다음 단계로 가세요.

## 4. Supabase에 구글 연결

1. Supabase → **Authentication → Sign In / Providers → Google**을 엽니다.
2. **Enable Sign in with Google**을 켜고, **Client IDs**에 클라이언트 ID를, **Client Secret (for OAuth)**에 보안 비밀번호를 붙여 넣고 **Save**.
3. 같은 화면의 **Callback URL**이 3-4단계에 넣은 리디렉션 URI와 똑같은지 확인합니다.

## 5. 주소 허용

**Authentication → URL Configuration**:

- **Site URL**: `https://hyuck9859-web.github.io/melbourne-whm-job-map/`
- **Redirect URLs → Add URL**: `https://hyuck9859-web.github.io/melbourne-whm-job-map/`

로그인이 끝나면 구글 → Supabase → 이 주소로 돌아옵니다. 목록에 없는 주소로는 돌아가지 않습니다.

## 6. (선택) 이메일 코드 로그인도 켜기

구글 로그인이 안 될 때 쓰는 예비 방법입니다. 비밀번호 없이 메일로 받은 6자리 코드로 로그인합니다.

- **Authentication → Sign In / Providers → Email**: 켜기.
- **Authentication → Emails → Magic Link** 템플릿 본문에 `{{ .Token }}`을 넣어 코드가 메일에 보이게 합니다. 예: `<p>로그인 코드: <b>{{ .Token }}</b></p>`
- 앱은 처음 보는 이메일로는 계정을 만들지 않게 되어 있습니다(`signup:false`). 이메일로 로그인할 사람은 **Authentication → Users → Add user**에 미리 추가하거나, 먼저 구글로 한 번 로그인하면 같은 이메일로도 들어올 수 있습니다.

## 7. 앱에 연결

**Project Settings → API Keys**(또는 상단 **Connect**)에서 두 값을 찾습니다.

- **Project URL**: `https://<프로젝트ID>.supabase.co`
- **Publishable key**(`sb_publishable_…`). 없으면 *Legacy API Keys*의 **anon public** 키.

이 두 값을 Claude에게 알려 주거나 `src/js/05-config.js`에 직접 넣습니다.

```js
const SB={url:'https://<프로젝트ID>.supabase.co',key:'<publishable 또는 anon 키>',signup:false};
```

그다음 `python scripts/build.py`로 다시 빌드하고 커밋·푸시하면, GitHub 페이지의 '내 이력서' 화면에 **Google로 로그인** 버튼이 나타납니다.

**`service_role` / `sb_secret_…` 키는 절대 넣지 마세요.** 모든 보안을 우회하는 관리자 키입니다.

## 8. 둘이 같이 쓰기 시작

1. 두 사람 모두 GitHub 페이지(`https://hyuck9859-web.github.io/melbourne-whm-job-map/#me`)에서 **Google로 로그인**합니다. 앱으로 설치했다면 앱 안에서 로그인하세요.
   아이폰에 설치한 앱에서 구글 화면이 사파리로 넘어가 로그인이 끝나지 않으면, 앱 안에서는 **이메일 코드로 로그인**(6번)을 쓰세요. 아이폰은 설치한 앱과 사파리의 저장소가 따로라서 그럴 수 있습니다.
2. 한 사람이 **기록에 보일 내 이름**을 적고 **같이 관리 시작** → 초대 코드 8자리가 나옵니다.
3. 다른 사람이 **초대 코드로 참여** → 코드와 자기 이름을 넣고 **참여**.
4. 그때까지 각자 저장해 둔 공고와 체크는 합쳐집니다. 그 뒤로는 한쪽에서 바꾸면 몇 초 안에 서버에 올라가고, 다른 쪽은 앱을 다시 열거나 화면으로 돌아올 때, 열어 둔 상태면 3분 안에 받아 옵니다. '지금 동기화'를 누르면 바로 받아 옵니다.
5. (권장) 둘 다 로그인한 뒤 **Authentication → Sign In / Providers**에서 **Allow new users to sign up**을 끕니다. 그러면 두 계정 말고는 새 계정이 생기지 않습니다.

## 알아 둘 점

- 무료 플랜은 **1주일 동안 사용이 없으면 프로젝트가 일시 정지**됩니다. 대시보드에서 *Restore*를 누르면 다시 켜지고, 정지 중에도 각 기기의 기록은 그대로 있습니다.
- 같은 공고를 둘이 거의 동시에 바꾸면 나중에 바꾼 쪽이 남습니다. 변경 기록에는 둘 다 남습니다.
- 메모를 고친 기록은 고친 뒤 1분쯤 지나 상대에게 올라갑니다(연달아 고친 것은 한 건으로 묶여요).
- **같이 관리 나가기**: 내 기기의 기록은 그대로 남고, 상대와는 더 이상 맞춰지지 않습니다. 마지막 사람이 나가면 공유 기록이 서버에서 지워집니다.
- **계정과 서버 기록 삭제**: 그 사람의 로그인 계정과 서버 기록이 지워지고(`delete_me`), 같이 관리에서도 빠집니다.
- 변경 기록에 보이는 이름은 각자 적은 이름입니다(처음에는 구글 계정 이름이 채워져 있으니 원하면 바꾸세요). 이메일 주소는 상대에게 보이지 않습니다.
- 로그인 세션은 기기의 브라우저 저장소에 있습니다. 함께 쓰는 컴퓨터에서는 로그아웃하세요.
