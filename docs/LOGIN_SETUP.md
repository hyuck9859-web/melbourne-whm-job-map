# 로그인 동기화 켜기 (Supabase, 무료)

로그인하면 지원 현황(저장한 공고·매물과 진행 상태)과 첫 주 체크리스트가 휴대폰·컴퓨터끼리 맞춰집니다.
이력서 분석 결과는 서버로 보내지 않고 각 기기에만 남습니다. 설정 전에도 '백업 파일'로 기기를 옮길 수 있습니다.

로그인은 비밀번호 없이 이메일로 받은 6자리 코드로 합니다. 기본값은 **관리자가 추가한 이메일만** 로그인할 수 있게 되어 있습니다(`signup:false`).

## 1. 프로젝트 만들기 (직접 하셔야 하는 부분)

1. https://supabase.com 에 가입하고 **New project**를 만듭니다. 지역은 `Sydney (ap-southeast-2)`가 가깝습니다.
2. 데이터베이스 비밀번호는 비밀번호 관리자에 저장해 두세요. 이 앱에는 필요 없습니다.

## 2. 표와 권한 만들기

**SQL Editor**에서 저장소의 `supabase/setup.sql` 내용을 붙여 넣고 **Run**을 누릅니다.

## 3. 로그인 설정

- **Authentication → Sign In / Providers → Email**: Email 켜기.
- **Authentication → Sign In / Providers**: *Allow new users to sign up* **끄기** (아무나 가입하지 못하게).
- **Authentication → Users → Add user**: 로그인할 사람의 이메일을 추가합니다(본인, 여자친구 등).
- **Authentication → Emails(Email Templates)**: *Magic Link* 템플릿 본문에 `{{ .Token }}`을 넣어 코드가 메일에 보이게 합니다. 예: `<p>로그인 코드: <b>{{ .Token }}</b></p>`
- **Authentication → URL Configuration**: Site URL을 `https://hyuck9859-web.github.io/melbourne-whm-job-map/`로.

## 4. 앱에 연결

**Project Settings → API**(또는 *Connect*)에서 두 값을 복사해 Claude에게 주거나 `src/js/05-config.js`에 직접 넣습니다.

```js
const SB={url:'https://<프로젝트>.supabase.co',key:'<anon public key>',signup:false};
```

- `anon public` 키는 공개용 키라 페이지에 들어가도 괜찮습니다. 표의 행 수준 보안(RLS)이 각자 자기 행만 읽고 쓰게 막습니다.
- **`service_role` 키는 절대 넣지 마세요.** 모든 보안을 우회하는 관리자 키입니다.

그다음 `python scripts/build.py`로 다시 빌드하고 커밋·푸시하면 '내 이력서' 화면에 로그인 칸이 나타납니다.

## 알아 둘 점

- 무료 플랜은 **1주일 동안 사용이 없으면 프로젝트가 일시 정지**됩니다. 대시보드에서 *Restore*를 누르면 다시 켜지고, 정지 중에도 각 기기의 기록은 그대로 있습니다.
- Supabase 기본 메일 발송은 시간당 보낼 수 있는 수가 적습니다. 두세 명이 쓰기에는 충분하고, 더 필요하면 *Authentication → SMTP*에 메일 서비스를 연결하세요.
- 로그인한 사람이 '계정과 서버 기록 삭제'를 누르면 그 계정과 서버 기록이 지워집니다(`delete_me` 함수).
