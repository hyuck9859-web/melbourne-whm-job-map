"""Daily data check (QA) after collect.py, before the data is published.

Severe problems stop the publish (exit 1): the previous data stays online and GitHub emails the owner that the
workflow failed. Smaller ones are listed as warnings. The result is written to data/qa.json, which the 출처 page
shows. Only post ids go into the report, never the text that triggered a check.

usage: python -X utf8 scripts/qa.py            (reads data/jobs.json and data/homes.json)
"""
import json, os, re, sys
from datetime import datetime, timedelta, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import collect as c  # noqa: E402  (patterns, distance helpers; importing runs nothing)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOW = datetime.now(timezone.utc)

# photos: only the hosts and folders the collectors accept
PHOTO_OK = re.compile(r'https://(?:firebasestorage\.googleapis\.com/v0/b/[a-z0-9.-]+/o/listings%2F(?:housing|jobs)%2F[A-Za-z0-9]+%2F'
                      r'|assets\.flatmatefinders\.com\.au/images/[0-9a-f]{32})')
# never stored for Flatmate Finders listings: occupants' sexuality, age, the "About occupants" text
FF_PRIVATE = re.compile(r'(?i)sexuality|\bgay\b|\blesbian\b|\bbisexual\b|about occupants|age group')
TEXT_KEYS = ('title', 'org', 'excerpt', 'pay', 'price', 'avail', 'area', 'areaKo')

LABELS = {
    'pii': '개인 연락처(이메일·전화·메신저 ID)가 글에 남음',
    'ff_private': 'Flatmate Finders 거주자 개인 정보가 저장됨',
    'bad_photo': '허용하지 않은 곳의 사진 주소',
    'bad_url': '원문 주소가 https가 아님',
    'dup_id': '같은 id가 두 번',
    'too_few': '공고·매물 수가 비정상적으로 적음',
    'far': '멜버른 시티에서 80km 넘는 위치',
    'future_post': '게시일이 미래',
    'expired': '게시 기간이 끝난 글 (앱에서는 숨김)',
    'price_odd': '주 금액이 이상함: 80달러 미만 또는 1500달러 초과 (앱에 "금액 표기 확인 필요" 표시)',
    'stale_source': '출처 수집이 36시간 넘게 안 됨 또는 실패',
    'no_title': '제목 없음',
    'no_close': '코미디 페스티벌 공고에 마감 시각 없음',
}
SEVERE = {'pii', 'ff_private', 'bad_photo', 'bad_url', 'dup_id', 'too_few'}


def texts(x):
    """The shown text fields, one string each (checked one by one, never joined)."""
    out = [str(x.get(k) or '') for k in TEXT_KEYS]
    for k in ('ev', 'facts'):
        v = x.get(k)
        if isinstance(v, dict):
            out += [str(y) for y in v.values()]
        elif isinstance(v, list):
            out += [str(y) for y in v]
    return out


def mel_today():
    return (NOW + timedelta(hours=10)).strftime('%Y-%m-%d')   # AEST; within a day of AEDT, enough for this check


def check(items, kind, sources, found):
    def hit(name, x):
        found.setdefault(name, []).append(x.get('id', '?'))

    if len(items) < 50:
        found.setdefault('too_few', []).append(f'{kind}:{len(items)}')
    seen = set()
    for x in items:
        i = x.get('id')
        if i in seen:
            hit('dup_id', x)
        seen.add(i)
        if any(c.EMAIL.search(t) or c.PHONE.search(t) or c.KAKAO.search(t) for t in texts(x)):
            hit('pii', x)
        if x.get('src') == 'ffinders' and FF_PRIVATE.search(json.dumps(x, ensure_ascii=False)):
            hit('ff_private', x)
        if any(not PHOTO_OK.match(u or '') for u in x.get('img') or []):
            hit('bad_photo', x)
        if not str(x.get('url', '')).startswith('https://'):
            hit('bad_url', x)
        if not str(x.get('title', '')).strip():
            hit('no_title', x)
        ll = x.get('ll')
        if ll and c.km(c.CBD, ll) > c.MAX_KM:
            hit('far', x)
        p = str(x.get('posted') or '')
        if p[:10] and p[:10] > (NOW + timedelta(days=1)).strftime('%Y-%m-%d'):
            hit('future_post', x)
        u = x.get('until')
        if isinstance(u, str) and u:
            if re.fullmatch(r'\d{4}-\d{2}-\d{2}', u):
                if u < mel_today():
                    hit('expired', x)
            else:
                try:
                    if datetime.fromisoformat(u.replace('Z', '+00:00')) < NOW - timedelta(hours=1):
                        hit('expired', x)
                except ValueError:
                    pass
        pw = x.get('pw')
        if kind == 'homes' and isinstance(pw, (int, float)) and (pw < 80 or pw > 1500):
            hit('price_odd', x)
        if x.get('src') == 'micf' and not (x.get('dates') or {}).get('close'):
            hit('no_close', x)
    for name, s in (sources or {}).items():
        if s.get('skipped'):
            continue
        t = s.get('checkedAt')
        try:
            old = not t or datetime.fromisoformat(t.replace('Z', '+00:00')) < NOW - timedelta(hours=36)
        except ValueError:
            old = True
        if s.get('ok') is False or old:
            found.setdefault('stale_source', []).append(f'{kind}:{name}')


def main():
    found = {}
    counts = {}
    for kind in ('jobs', 'homes'):
        d = json.load(open(os.path.join(ROOT, 'data', f'{kind}.json'), encoding='utf-8'))
        counts[kind] = len(d.get(kind) or [])
        check(d.get(kind) or [], kind, d.get('sources'), found)
    rep = lambda names: [{'check': n, 'label': LABELS[n], 'count': len(found[n]), 'ids': found[n][:5]}
                         for n in names if n in found]
    severe, warn = rep(sorted(SEVERE)), rep(sorted(set(LABELS) - SEVERE))
    out = {'checkedAt': NOW.strftime('%Y-%m-%dT%H:%M:%SZ'), 'ok': not severe, **counts, 'severe': severe, 'warn': warn}
    c.save_json(os.path.join(ROOT, 'data', 'qa.json'), out, pretty=True)
    for r in severe:
        print(f"SEVERE {r['check']}: {r['count']} ({r['label']}) e.g. {r['ids']}")
    for r in warn:
        print(f"warn   {r['check']}: {r['count']} ({r['label']}) e.g. {r['ids']}")
    print(f"qa: jobs {counts['jobs']}, homes {counts['homes']}, {len(severe)} severe, {len(warn)} warnings")
    return 1 if severe else 0


if __name__ == '__main__':
    sys.exit(main())
