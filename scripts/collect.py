#!/usr/bin/env python3
"""Collect Melbourne job and housing posts into data/jobs.json and data/homes.json.

Standard library only, so the daily GitHub Actions run needs no installs.

Sources (robots.txt checked 2026-12-09, all allow these paths):
  hojubada.com        Korean community board. sitemap.xml -> /jobs/<id> and /housing/<id>
                      pages -> schema.org JobPosting / RealEstateListing + labelled fields
  employmenthero.com  /jobs/melbourne-vic/ listing pages carry each job as JSON (Crawl-delay 10)
  Crown Melbourne     public Workday job search (crownresorts.wd3.myworkdayjobs.com)
Suburb coordinates: OpenStreetMap Nominatim, cached in data/geo.json, max 1 request/second.

Each record keeps the source URL, the dates, and for every tag or warning the exact
phrase from the post that triggered it ("ev"). Emails and phone numbers are removed
from excerpts; the app links to the original post for contact details.
"""
import hashlib, html, json, math, os, re, sys, time, urllib.parse, urllib.request, zlib
from datetime import datetime, timedelta, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
JOBS = os.path.join(DATA, 'jobs.json')
HOMES = os.path.join(DATA, 'homes.json')
GEO = os.path.join(DATA, 'geo.json')
UA = 'melbourne-whm-job-map/1.0 (+https://github.com/hyuck9859-web/melbourne-whm-job-map)'
NOW = datetime.now(timezone.utc)
CBD = (-37.8136, 144.9631)
MAX_KM = 80
RULES = 6                     # bump when job tagging rules change: cached job posts are re-read
HOME_RULES = 5                # same for housing posts (5: move-in terms, wider warning rules)
HB_JOB_DAYS, HB_HOME_DAYS = 62, 45
# hojubada's terms (https://hojubada.com/terms, read 2026-12-10) forbid collecting its posts with crawlers or scripts the
# company has not allowed. The owner decided (2026-12-11) to collect anyway for personal use, as lightly as possible:
# once a day, only posts that are new or changed since the last run, and stop at once if the site refuses us.
# HOJUBADA=1 turns it on (the daily workflow sets it). Off, posts collected before stay until they age out.
HOJUBADA = os.environ.get('HOJUBADA') == '1'
HB_PAUSE = '이번 실행은 호주바다를 건너뜀 (하루 한 번 정기 실행에서만 받음) — 이전에 모은 글 표시'
HB_MAX_FETCH = int(os.environ.get('HB_MAX_FETCH', '900'))
# hojubada posts we read that are not in the published data (people looking for work or a room, posts that later
# drop out, deleted posts): {kind: {url: [lastmod, record or null]}}. Without it they would be downloaded again
# every day. Only rewritten after a successful run.
HB_SEEN_F = os.path.join(DATA, 'hb_seen.json')
HB_GOT = {}
MIN_PT, MIN_CASUAL = 26.44, 33.05   # Fair Work National Minimum Wage from 1 July 2026


def log(*a):
    print(' '.join(str(x) for x in a), flush=True)


def get(url, data=None, headers=None, timeout=40, tries=3, wait=6):
    h = {'User-Agent': UA, 'Accept-Language': 'en-AU,en;q=0.8,ko;q=0.6'}
    h.update(headers or {})
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=h), timeout=timeout) as r:
                return r.read().decode('utf-8', 'replace')
        except Exception as e:  # noqa: BLE001
            if i == tries - 1:
                raise
            log('  retry', url, e)
            time.sleep(wait * (i + 1) * (5 if '429' in str(e) else 1))


def text_of(s):
    s = re.sub(r'(?is)<(script|style).*?</\1>', ' ', s or '')
    s = re.sub(r'(?i)<br\s*/?>|</p>|</li>|</h\d>|</div>', '\n', s)
    s = html.unescape(re.sub(r'<[^>]+>', ' ', s))
    s = re.sub(r'[ \t ]+', ' ', s)
    return re.sub(r'\n\s*\n+', '\n', s).strip()


def page_lines(page):
    t = re.sub(r'(?is)<(script|style).*?</\1>', '', page)
    return [l.strip() for l in html.unescape(re.sub(r'<[^>]+>', '\n', t)).split('\n') if l.strip()]


EMAIL = re.compile(r'[\w.+-]+@[\w-]+(?:\.[\w-]+)+')
PHONE = re.compile(r'(?:\+?61[\s.-]?|0)4\d{2}[\s.-]?\d{3}[\s.-]?\d{3}|(?:\+?61[\s.-]?|0)[2378][\s.-]?\d{4}[\s.-]?\d{4}|\b04\d{8}\b')
# English names only as whole words, and "line" only when an id follows ("Caroline Springs", "tram line 86" stay)
KAKAO = re.compile(r'(?i)(카톡|카카오톡?|(?<![a-z])kakao(?:talk)?(?![a-z])|오픈채팅|위챗|(?<![a-z])wechat(?![a-z])|라인|(?<![a-z])line(?=\s*(?:id\b|아이디|[:：])))'
                   r'\s*(?:id|아이디)?\s*[:：]?\s*[A-Za-z0-9_.-]{3,}')


def scrub(s):
    s = EMAIL.sub('[이메일]', s)
    s = PHONE.sub('[전화]', s)
    return KAKAO.sub(lambda m: m.group(1) + ' [ID]', s)


def snippet(text, m, width=40):
    a, b = max(0, m.start() - width), min(len(text), m.end() + width)
    s = re.sub(r'\s+', ' ', text[a:b]).strip()
    return scrub(('…' if a else '') + s + ('…' if b < len(text) else ''))


def excerpt(body, n=260):
    ex = scrub(re.sub(r'\s+', ' ', body)).strip()
    return ex[:n] + ('…' if len(ex) > n else '')


def iso(d):
    return d.astimezone(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ') if d else None


def parse_dt(s):
    if not s:
        return None
    try:
        d = datetime.fromisoformat(s.replace('Z', '+00:00'))
        return d if d.tzinfo else d.replace(tzinfo=timezone.utc)
    except ValueError:
        return None


def km(a, b):
    t = math.radians
    dl, dn = t(b[0] - a[0]), t(b[1] - a[1])
    x = math.sin(dl / 2) ** 2 + math.cos(t(a[0])) * math.cos(t(b[0])) * math.sin(dn / 2) ** 2
    return 2 * 6371 * math.asin(math.sqrt(x))


def load_json(p, default):
    try:
        with open(p, encoding='utf-8') as f:
            return json.load(f)
    except Exception:  # noqa: BLE001
        return default


def save_json(p, obj, pretty=False):
    with open(p, 'w', encoding='utf-8', newline='\n') as f:
        if pretty:
            json.dump(obj, f, ensure_ascii=False, indent=1, sort_keys=True)
        else:
            json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')


# ------------------------------------------------------------------ geocoding
GEOCACHE = load_json(GEO, {})
ALIAS = {'melbourne': 'metro', '멜번': 'metro', '멜버른': 'metro', 'greater melbourne': 'metro',
         'melbourne cbd': 'cbd', 'cbd': 'cbd', 'melbourne city': 'cbd', 'city': 'cbd', '멜번 cbd': 'cbd', '멜버른 cbd': 'cbd',
         'melbourne city centre': 'cbd', '시티': 'cbd', '멜번 시티': 'cbd', '멜버른 시티': 'cbd'}
# the text names the CBD itself (not "10 minutes from the city", not a shop called "City Beauty")
CBD_TEXT = re.compile(r'\bCBD\b|(?<![가-힣A-Za-z])(?:시티|씨티)(?![가-힣])(?!\s*(?:에서|근처|인근|외곽|까지|부근|쪽|옆|바로|\d))|city centre|in the city\b', re.I)


def geo_key(area):
    k = re.sub(r'\s+', ' ', (area or '').strip().lower())
    k = re.sub(r',?\s*(victoria|vic)\b.*$', '', k)
    k = re.sub(r'\s*\d{4}$', '', k).strip(' ,')
    return ALIAS.get(k, k)


def geocode(area):
    """[lat, lon, quality] for a suburb name, or None. quality: 'suburb' or 'city'."""
    k = geo_key(area)
    if not k or k in ('australia', 'remote', 'victoria', 'vic'):
        return None
    if k == 'metro':
        return [CBD[0], CBD[1], 'city']          # only "Melbourne": no suburb known
    if k == 'cbd':
        return [CBD[0], CBD[1], 'suburb']
    if k not in GEOCACHE:
        q = urllib.parse.urlencode({'q': f'{k}, Victoria, Australia', 'format': 'json', 'limit': 1, 'countrycodes': 'au'})
        try:
            time.sleep(1.2)
            r = json.loads(get('https://nominatim.openstreetmap.org/search?' + q, timeout=30))
            GEOCACHE[k] = [round(float(r[0]['lat']), 5), round(float(r[0]['lon']), 5)] if r else None
        except Exception as e:  # noqa: BLE001
            log('  geocode failed', k, e)
            return None
    v = GEOCACHE.get(k)
    return [v[0], v[1], 'suburb'] if v else None


# ------------------------------------------------------------------ job rules
CATS = [  # first match on the title wins, then the start of the body. Industry first, so "Cafe Manager" stays a cafe job
    ('kitchen', r'주방|키친|kitchen|chef|셰프|쉐프|\bcook\b|쿡|sushi|스시|dishwash|설거지|프렙|pastry|베이커|baker|cuisine|sandwich|샌드위치'),
    ('cafe', r'카페|바리스타|barista|\bcaf[eé]\b|coffee|커피|브런치'),
    ('hall', r'홀\b|홀서빙|홀 서빙|홀스탭|홀 스탭|서빙|웨이터|웨이트리스|waiter|waitress|wait ?staff|front of house|\bfoh\b|food (?:and|&) beverage|food[- ]+beverage|\bf&b\b|food runner|러너|\bhost(?:ess)?\b|bartender|바텐더|\bbar\b|sommelier|restaurant|레스토랑|식당|이자카야|포차|올라운더|all.?rounder|dining|홀\s*(?:직원|스텝|스탭|파트|매니저)'),
    ('hotel', r'hotel|호텔|housekeep|하우스키핑|room attendant|concierge|night audit|guest service|front office'),
    ('cleaning', r'청소|클리닝|cleaner|cleaning'),
    ('beauty', r'뷰티|네일|\bnail|속눈썹|\blash|헤어|\bhair|미용|스킨케어|beauty|\bspa\b|마사지|massage|therapist|테크니션|personal trainer|fitness|\bgym\b|pilates|yoga|필라테스|요가|헬스'),
    ('retail', r'리테일|retail|sales assistant|\bstore\b|shop assistant|매장|마트|편의점|캐셔|cashier|판매|merchandis|sales associate|checkout'),
    ('events', r'event|이벤트|stadium|venue|festival|usher|crowd|ticket|wedding|exhibition|박람회|brand ambassador|promo(?:tion)?s?\b|프로모션|staging|stagehand|lighting|sound|audio.?visual|\bav\b|theat(?:re|er)|fan experience|visitor (?:experience|services)|guest experience|gallery|museum|갤러리|미술관|박물관'),
    ('creative', r'designer|디자이너|graphic|content (?:creat|produc)|콘텐츠|photograph|사진|videograph|영상|촬영|creative|illustrat|animator|copywrit|social media|소셜\s*미디어|\bsns\b|인스타|art director|stylist'),
    ('care', r'care worker|aged care|disability|support worker|childcare|child care|children|young people|educator|early learning|nanny|tutor|과외|보육|teacher|nurse|간호|community worker|youth|social worker|counsell?or|practitioner|mental health|\baod\b|alcohol|drugs?\b|remand|case (?:manager|worker)|health professional|psycholog|assessor'),
    ('trades', r'페인트|paint|labou?rer|타일|\btile|carpent|electric|plumb|construction|공사|인테리어|용접|weld|mechanic|technician|정비|maintenance|service advisor|hvac|site supervisor|site manager|foreman|landscap|gardener|greenkeep|turf|horticultur|조경'),
    ('logistics', r'창고|warehouse|picker|packer|forklift|driver|드라이버|배달|delivery|courier|logistic|물류|storeperson|이사|removal|dispatch|드라이빙|딜리버리|배송|택배|이삿짐|작업장|공장|factory|가공|포장|packing|stock control'),
    ('pro', r'accountant|accounting|engineer|developer|programmer|software|analyst|scientist|specialist|consultant|architect|\bdata\b|cyber|\bproduct\b|head of|lawyer|solicitor|paralegal|legal|compliance|audit|actuar|이민|회계사|변호사|\bmanager\b|director|executive|\bchief\b|general manager|\bgm\b|principal|partner|strategist|business development|sales (?:representative|consultant|executive|manager)|account manager|financial (?:plann|advi)|wealth|mortgage|broker|graduate|회계'),
    ('office', r'리셉션|reception|\badmin|사무|office (?:assistant|coordinator|administrator|junior)|data entry|bookkeep|payroll|accounts (?:payable|receivable)|customer (?:service|support|experience)|call cent|contact cent|\bhr\b|human resources|people (?:and|&) culture|recruit|marketing (?:assistant|coordinator|officer)|coordinator|assistant|officer|secretary|clerk|workforce|people operations|planner|\bsales\b'),
]
CAT_RE = [(k, re.compile(p, re.I)) for k, p in CATS]
TAGS = {
    'rsa': r'\bRSA\b',
    'english': r'영어|english|fluent|communication skills',
    'korean': r'한국어|한국말|korean[- ](?:speak|speaker|language)|speak(?:s|ing)? korean|fluent in korean|bilingual[^.\n]{0,30}korean',
    'japanese': r'일본어|japanese[- ](?:speak|speaker|language)|speak(?:s|ing)? japanese|fluent in japanese|\bJLPT\b|bilingual[^.\n]{0,30}japanese',
    'chinese': r'중국어|mandarin|cantonese|chinese[- ](?:speak|speaker|language)|speak(?:s|ing)? chinese|fluent in chinese',
    'barista_exp': r'바리스타\s*(?:경력|경험)|barista experience|experienced barista|\d+\s*(?:년|years?)\s*(?:이상\s*)?(?:의\s*)?(?:바리스타|barista)',
    'no_exp': r'초보|경력\s*무관|경험\s*무관|무경험|경험이?\s*없어도|no (?:prior )?experience (?:required|necessary|needed)|without experience|will train|가르쳐\s*드|처음(?:이신|인)\s*분',
    'whv': r'워홀|워킹\s*홀리데이|working holiday|\bWHV\b|\bWHM\b|(?:subclass|visa|비자)\s*\(?(?:417|462)\b|\b(?:417|462)\s*(?:visa|비자)',
    'weekend': r'주말|weekends?|토[,·]\s*일|saturday|sunday',
    'night': r'야간|심야|새벽|late night|night shift|overnight',
    'design': r'canva|capcut|photoshop|illustrator|figma|graphic design|디자인|\bsns\b|instagram|인스타|콘텐츠|content creat|social media|사진\s*촬영',
    'license': r'운전\s*면허|driver.?s? licen[cs]e|own car|own vehicle|차량\s*소지|자차',
    'senior': r'\b(?:manager|director|head|senior|lead|supervisor|executive|principal)\b|매니저|팀장|실장|경력\s*[2-9]\s*년|[2-9]\+?\s*years',
    'visa': r'citizens?\s*(?:or|and|/)\s*(?:permanent|PR\b)|permanent residen(?:t|cy|ts)\s*(?:only|required|or)|must be (?:an? )?(?:australian )?citizen|baseline clearance|security clearance|시민권|영주권자\s*(?:만|only)',
    'rights': r'(?:full|unrestricted)\s+(?:australian\s+)?(?:working|work) rights|(?:working|work) rights in australia|right to work in australia',
}
TAG_RE = {k: re.compile(p, re.I) for k, p in TAGS.items()}
FLAGS = {
    'cash': r'캐쉬(?!어)|캐시(?!어|백)|현금|cash\s*(?:pay|in hand|only|job)',
    'abn': r'(?<!no )\bABN\b(?!\s*(?:아님|아닌|아니|x\b|불가|안\s*됨|no\b))',
    'commission': r'커미션|\bcommissions?\b|commission[- ]based',
    'unpaid': r'무급(?!\s*(?:트라이얼\s*)?(?:없|x\b|no\b|아님))|unpaid(?!\s*leave)|무료\s*트라이얼|트라이얼\s*무급',
    'trial': r'트라이얼(?!\s*(?:은\s*)?(?:없|x\b|no\b))|트라이아웃|trial shift|work trial',
}
FLAG_RE = {k: re.compile(p, re.I) for k, p in FLAGS.items()}
SEEKER = re.compile(r'^\s*\[?\s*구직|일\s*(?:자리)?\s*(?:구해요|구합니다|찾습니다|찾아요)|구직합니다|구직중')


HALL_STRICT = re.compile(r'홀|서빙|waiter|waitress|front of house|\bfoh\b|올라운더|all.?rounder|러너|runner', re.I)


CS_TITLE = re.compile(r'customer (?:service|experience|support|care)|client (?:service|experience)|call cent|contact cent|고객\s*(?:응대|서비스|상담)', re.I)
MGR_TITLE = re.compile(r'\b(?:manager|director|head|lead|executive|chief)\b', re.I)


def classify(title, body):
    hit = [k for k, rx in CAT_RE if rx.search(title)]
    if 'kitchen' in hit and HALL_STRICT.search(title):
        return 'hall'          # "홀·주방 스태프" posts take both; list them with floor jobs
    for k, rx in CAT_RE:
        if k == 'pro' and CS_TITLE.search(title) and not MGR_TITLE.search(title):
            return 'office'    # "Customer Experience Consultant" is front-line service work, not a specialist role
        if rx.search(title):
            return k
    for k, rx in CAT_RE:
        if rx.search(body[:500]):
            return k
    return 'other'


def tag_job(title, pay, body):
    text = f'{title}\n{pay}\n{body}'
    tags, flags, ev = [], [], {}
    for k, rx in TAG_RE.items():
        src = title if k == 'senior' else text
        m = rx.search(src)
        if m:
            tags.append(k)
            ev[k] = snippet(src, m)
    for k, rx in FLAG_RE.items():
        m = rx.search(text)
        if m:
            flags.append(k)
            ev['!' + k] = snippet(text, m)
    for m in re.finditer(r'(?:\$\s?(\d{2}(?:\.\d{1,2})?)|(?<![\d.$A-Za-z])(\d{2}\.\d{2})|^\s*(\d{2})(?=\s*(?:\+|불|달러|/|시간|$)))(?![\d%]|\.[xX])', pay or ''):
        v = float(m.group(1) or m.group(2) or m.group(3))
        tail = (pay[m.end():m.end() + 12] or '').lower()
        if 15 <= v < MIN_PT and not re.match(r'\s*(?:k|,\d|000|만|천)', tail):
            flags.append('below_min')
            ev['!below_min'] = f'급여 표기 "{pay.strip()[:60]}"'
            break
    return tags, sorted(set(flags)), ev


TYPE_MAP = {'FULL_TIME': '풀타임', 'PART_TIME': '파트타임', 'CONTRACTOR': '계약', 'TEMPORARY': '임시', 'CASUAL': '캐주얼',
            'INTERN': '인턴', 'Full-time': '풀타임', 'Full time': '풀타임', 'Part-time': '파트타임', 'Part time': '파트타임',
            'Casual': '캐주얼', 'Contract': '계약', 'Temporary': '임시'}


def norm_type(t, text=''):
    if isinstance(t, list):
        t = t[0] if t else ''
    t = (t or '').strip()
    t = TYPE_MAP.get(t, '' if t in ('OTHER', 'Other') else t)
    if re.search(r'캐주얼|캐쥬얼|\bcasual\b', text, re.I) and t in ('', '파트타임'):
        t = '캐주얼'
    return t


def finish_job(j, body):
    j['cat'] = classify(j['title'], body)
    j['tags'], j['flags'], j['ev'] = tag_job(j['title'], j.get('pay', ''), body)
    j['excerpt'] = excerpt(body)
    j['rules'] = RULES
    return j


def place_job(j):
    ll = geocode(j.get('area'))
    if ll and ll[2] == 'city' and ('cbd' in (j.get('areaKo') or '').lower()
                                   or CBD_TEXT.search(f"{j.get('title', '')} {j.get('excerpt', '')[:200]}")):
        # hojubada's region field "멜번 CBD", or the post itself says CBD/시티: place it in the CBD, not "somewhere in Melbourne"
        ll = [CBD[0], CBD[1], 'suburb']
        j['area'] = 'Melbourne CBD'
    if ll and km(CBD, ll) > MAX_KM:
        return False
    j['ll'] = ll
    return True


# ------------------------------------------------------------------ hojubada
def hb_sitemap(kind, days):
    xml = get('https://hojubada.com/sitemap.xml')
    out = []
    for block in re.findall(r'<url>(.*?)</url>', xml, re.S):
        # post ids are UUIDs or 20-character ids; /area/... and other listing pages contain a further slash
        loc = re.search(rf'<loc>(https://hojubada\.com/{kind}/[A-Za-z0-9-]{{18,}})</loc>', block)
        if loc:
            lm = re.search(r'<lastmod>([^<]+)</lastmod>', block)
            out.append((loc.group(1), lm.group(1) if lm else ''))
    cutoff = (NOW - timedelta(days=days)).strftime('%Y-%m-%d')
    return [e for e in out if not e[1] or e[1] >= cutoff]


def hb_ld(page, typ):
    for s in re.findall(r'<script type="application/ld\+json">(.*?)</script>', page, re.S):
        try:
            x = json.loads(s)
        except ValueError:
            continue
        for y in (x if isinstance(x, list) else [x]):
            if isinstance(y, dict) and y.get('@type') == typ:
                return y
    return None


def after(lines, label):
    for i, l in enumerate(lines[:-1]):
        if l == label:
            return lines[i + 1]
    return ''


def hb_posted(lines):
    i = lines.index('판매자') if '판매자' in lines else -1
    for l in lines[i + 1:i + 3] if i >= 0 else []:
        m = re.match(r'(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일', l)
        if m:
            return f'{m.group(1)}-{int(m.group(2)):02d}-{int(m.group(3)):02d}'
    return None


def hb_collect(kind, days, prev, parse):
    old = {r['url']: r for r in prev if r.get('src') == 'hojubada'}
    seen = load_json(HB_SEEN_F, {}).get(kind, {})
    entries = hb_sitemap(kind, days)
    log(f'hojubada/{kind}: {len(entries)} URLs in sitemap (last {days} days)')
    out, fetched, got = [], 0, {}
    for url, lm in entries:
        o = old.get(url)
        if not o and url in seen and seen[url][0] >= lm:
            got[url] = seen[url]
            if not seen[url][1]:
                continue                # read before, not a usable post: not downloaded again until it changes
            o = dict(seen[url][1])
        if o and o.get('lastmod', '') >= lm:
            # unchanged post: never fetched again. When the category rules change, re-read the category from the
            # stored title and opening lines instead of downloading every post again.
            if kind == 'jobs' and o.get('rules') != RULES:
                o = dict(o, cat=classify(o['title'], o.get('excerpt') or ''), rules=RULES)
            elif kind == 'housing' and o.get('rules') != HOME_RULES:
                o = rehome(o)
            got[url] = [o['lastmod'], o]
            out.append(o)
            continue
        if fetched >= HB_MAX_FETCH:
            if o:
                out.append(o)
            continue
        try:
            time.sleep(2.0)
            page = get(url, tries=1)
            fetched += 1
        except Exception as e:  # noqa: BLE001
            if re.search(r'HTTP Error (?:403|429)', str(e)):
                # the site is refusing us: stop here (no retries, no workarounds); run_source keeps the last posts
                raise RuntimeError(f'hojubada refused the request ({e}); stopped') from e
            log('  fail', url, e)
            if 'HTTP Error 404' in str(e):
                got[url] = [lm, None]   # deleted but still in the sitemap
            if o:
                out.append(o)
            continue
        rec = parse(url, page)
        if rec:
            rec['lastmod'] = lm
            out.append(rec)
        got[url] = [lm, rec]
    HB_GOT[kind] = got
    log(f'hojubada/{kind}: fetched {fetched}, kept {len(out)}')
    return out


def hb_save_seen(kind, published):
    """After a successful run, remember the posts we read that did not make it into the published data."""
    if kind not in HB_GOT:
        return
    allseen = load_json(HB_SEEN_F, {})
    allseen[kind] = {u: v for u, v in HB_GOT[kind].items() if u not in published}
    save_json(HB_SEEN_F, allseen)
    log(f'hojubada/{kind}: remembered {len(allseen[kind])} posts that are read but not shown')


# The photos a poster attached, as hojubada lists them for that post. Photos are kept only when the page proves they
# belong to this post; on any doubt the post shows no photos (never a guess, never another post's photo).
HB_IMG = re.compile(r'https://firebasestorage\.googleapis\.com/v0/b/[a-z0-9.-]+/o/listings%2F(?:housing|jobs)%2F'
                    r'([A-Za-z0-9]+)%2F[^"\\?\s<>]+\?alt=media\\u0026token=[0-9a-f-]{36}')
HB_IMG_MAX = 12


def _ld_image(ld):
    v = (ld or {}).get('image')
    if isinstance(v, list):
        v = v[0] if v else ''
    if isinstance(v, dict):
        v = v.get('url') or ''
    return v if isinstance(v, str) else ''


def hb_images(page, pid, ld_image=''):
    """The page's data holds each post as one object: "imageURLs":[...], ..., "userId":"...", ..., "id":"<post id>".
    The list is used only when
      - it sits in the object that ends with this post's id (no other "id" in between),
      - every entry is an upload in the poster's own folder (listings/<board>/<userId>/...), and
      - the photo the page names as the post's image in its ld+json (when there is one) is in the list."""
    q = '\\"'
    key = f'{q}id{q}:{q}{pid}{q}'
    obj, start = None, 0
    while obj is None:
        ip = page.find(key, start)
        if ip < 0:
            return []
        start = ip + 1
        ia = page.rfind(f'{q}imageURLs{q}:[', 0, ip)
        if ia >= 0 and f'{q}id{q}:' not in page[ia:ip]:
            obj = page[ia:ip]
    arr = obj[:obj.find(']') + 1]
    found = list(HB_IMG.finditer(arr))
    uid = re.search(r'\\"userId\\":\\"([A-Za-z0-9]+)\\"', obj)
    if not found or not uid or arr.count('https://') != len(found) or any(m.group(1) != uid.group(1) for m in found):
        return []
    urls = list(dict.fromkeys(m.group(0).replace('\\u0026', '&') for m in found))
    if ld_image and ld_image.split('?')[0] not in {u.split('?')[0] for u in urls}:
        return []
    return urls[:HB_IMG_MAX]


def hb_job(url, page):
    ld = hb_ld(page, 'JobPosting')
    if not ld:
        return None
    lines = page_lines(page)
    title = re.sub(r'\s+', ' ', ld.get('title') or '').strip()
    if SEEKER.search(title):
        return None
    body = text_of(ld.get('description', ''))
    org = re.sub(r'\s+', ' ', (ld.get('hiringOrganization') or {}).get('name') or '').strip()
    addr = (ld.get('jobLocation') or {}).get('address') or {}
    pay = after(lines, '급여')[:80]
    j = {'src': 'hojubada', 'id': 'hb:' + url.rsplit('/', 1)[-1], 'url': url, 'title': title,
         'org': '' if org == title else org, 'area': addr.get('addressLocality') or '', 'areaKo': after(lines, '지역'),
         'posted': ld.get('datePosted'), 'until': ld.get('validThrough'),
         'type': norm_type(ld.get('employmentType'), title + ' ' + body), 'pay': pay, 'lang': 'ko'}
    imgs = hb_images(page, url.rsplit('/', 1)[-1], _ld_image(ld))
    if imgs:
        j['img'] = imgs
    return finish_job(j, body)


ROOM = [  # checked on the title first, then the start of the body; first match wins
    ('takeover', r'테이크\s*오버|take\s*over|렌트\s*양도|리스\s*양도|계약\s*양도|양도|lease\s*transfer|transfer\s*(?:of\s*)?lease'),
    ('living', r'거실(?!\s*(?:쉐어\s*)?(?:없|x\b))'),
    ('shared', r'[2-4]\s*인\s*1?\s*실|쉐어\s*룸|셰어\s*룸|룸\s*쉐어|twin|shared room|share room|방\s*같이'),
    ('master', r'마스터\s*룸|마스터룸|master'),
    ('single', r'독방|싱글\s*룸|single\s*room|세컨\s*룸|세컨드\s*룸|개인\s*방|own room|private room|\b방\s*1개|큰방|작은방'),
    # a whole place only when the post says so; "2B1B 아파트" alone describes the flat a room is in
    ('whole', r'집\s*전체|아파트\s*전체|유닛\s*전체|하우스\s*전체|전체\s*렌트|통\s*렌트|통째|entire|whole\s+(?:house|unit|apartment|place|flat)|스튜디오(?!\s*같)|studio(?!\s*like)'),
]
SHARE = re.compile(r'쉐어|셰어|share|플랫\s*메이트|flatmate|하우스\s*메이트|housemate|룸\s*메이트|roommate|명\s*(?:살|거주)|같이\s*(?:살|지내)', re.I)
ROOM_RE = [(k, re.compile(p, re.I)) for k, p in ROOM]
HOME_TAGS = {
    'bills': r'빌\s*(?:비\s*)?포함|빌포|모든\s*빌|bills?\s*incl|including bills|공과금\s*포함',
    'nobills': r'빌\s*(?:비\s*)?미포함|빌\s*별도|bills?\s*(?:not incl|excl|extra|separate)|공과금\s*별도',
    'female': r'여성|여자|female|girls? only|women',
    'male': r'남성|남자|\bmale\b|boys? only',
    'any': r'남녀\s*무관|성별\s*무관|무관|any gender',
    'couple': r'커플|couple',
    'furnished': r'풀\s*퍼니|퍼니쉬|퍼니시|가구\s*(?:완비|포함|있)|furnished',
    'ensuite': r'개인\s*(?:화장실|욕실)|전용\s*(?:화장실|욕실)|ensuite|en-suite',
    'short': r'단기|short[\s-]*term|\d+\s*주\s*(?:만|단기)',
    'parking': r'주차|parking|car\s*space',
    'tram': r'트램|tram',
    'train': r'기차역|트레인|train|역\s*(?:도보|근처|앞)',
    'gym': r'헬스장|\bgym\b|수영장|pool',
}
HOME_TAG_RE = {k: re.compile(p, re.I) for k, p in HOME_TAGS.items()}
HOME_SEEK = re.compile(r'(?:방|집|숙소|룸|자리|쉐어\s*하우스)\s*(?:을|를)?\s*(?:구해요|구합니다|찾습니다|찾아요|구함|구하고)|^\s*\[?\s*구해요')
# not a room on offer: a shop/business being sold, or a post edited to say it is already let
NOT_HOME = re.compile(r'(?:상가|창고|사무실|오피스)\s*(?:/\s*)?(?:임대|렌트|lease)|카페\s*/\s*상가|냉장창고|commercial|(?:가게|매장|식당|비즈니스|business|사업체)\s*(?:를|을)?\s*(?:take\s*over|테이크\s*오버|양도|매매|인수)|권리금'
                      r'|(?:임대|계약|거래|렌트)\s*완료|\b(?:rented|leased)\b|\[?\s*마감\s*\]?', re.I)
HOME_SEEK_BODY = re.compile(r'(?:방|집|숙소|룸)\s*(?:을|를)?\s*(?:(?:찾고|구하고)\s*있(?:습니다|어요|음)|찾아요|찾습니다)')   # "…살 방을 찾고 있습니다": a seeker, even if the title says takeover
HOME_OFFER = re.compile(r'쉐어생|하우스\s*메이트|입주자|세입자|룸메|메이트|테이크\s*오버|양도|모십니다|나왔|있습니다|available|모집')


def weekly_price(price, text=''):
    s0 = price or ''
    m = re.search(r'(?<![\d,])(\d{3}),\s?(\d{3})(?![\d,])', s0)   # "270,280": two rents for two rooms, not 270,280 dollars
    if m and int(m.group(1)) >= 100:
        return min(int(m.group(1)), int(m.group(2))), 'week'
    m = re.search(r'(?:주|week(?:ly)?|pw)\s*\$?\s*(\d{2,4})(?!\s*(?:주|일))|\$?\s*(\d{2,4})\s*(?:/\s*(?:주|week|wk)\b|pw\b|per week)', s0, re.I)
    if m and not re.search(r'2\s*주\s*\$?\s*' + (m.group(1) or m.group(2)), s0):
        return int(m.group(1) or m.group(2)), 'week'
    s = s0.replace(',', '')
    m = re.search(r'(\d{2,5}(?:\.\d+)?)', s)
    if not m:
        return None, ''
    v = float(m.group(1))
    if re.search(r'월|month|pcm|/\s*m\b', s, re.I) or (v >= 1200 and not re.search(r'주|week|pw', s, re.I)):
        return round(v * 12 / 52), 'month'
    if re.search(r'2\s*주|fortnight|격주', s, re.I):
        return round(v / 2), 'fortnight'
    if re.search(r'(?:하루|1일|박|night|day)\b', s, re.I) and v < 150:
        return None, 'night'
    return round(v), 'week'


KNUM = {'한': 1, '두': 2, '세': 3, '네': 4, '다섯': 5, '여섯': 6}
_N = r'(\d{1,2}|한|두|세|네|다섯|여섯)'
_BK = r'(?:본드|디파짓|보증금|bond|deposit)(?:\s*비)?'
_SEP = r'\s*(?:은|는|:|-|=)?\s*'
_NOT_AFTER = r'(?!\s*(?:노티스|notice|전|페이|pay))'
T_BOND_W = [re.compile(_BK + _SEP + _N + r'\s*(?:주|weeks?)\s*(?:치|분)?', re.I),
            re.compile(_N + r'\s*(?:주|weeks?)\s*(?:치|분)?\s*(?:의\s*)?(?:렌트\s*)?' + _BK, re.I)]
T_BOND_M = [re.compile(_BK + _SEP + r'(?:' + _N + r'\s*(?:개월|달)|(one|a) month)', re.I),
            re.compile(_N + r'\s*(?:개월|달)\s*(?:치|분)?\s*(?:의\s*)?(?:렌트\s*)?' + _BK, re.I)]
T_BOND_D = re.compile(_BK + _SEP + r'(?:\$\s*([\d,]{3,6})|([\d,]{3,6})\s*(?:불|달러|\$))', re.I)
T_PAY = [re.compile(r'(\d)\s*주\s*(?:씩\s*)?(?:페이|pay|지불|결제)', re.I),
         re.compile(r'(?:페이|렌트\s*(?:비)?\s*(?:지불|결제))\s*(?:는|:)?\s*(\d)\s*주', re.I)]
T_NOTICE = [re.compile(r'(?:노티스|notice)\s*(?:기간)?' + _SEP + r'(\d{1,2})\s*(주|일|weeks?|days?)', re.I),
            re.compile(r'(\d{1,2})\s*(주|일|weeks?|days?)\s*(?:전\s*)?(?:노티스|notice)', re.I)]
T_MIN = [re.compile(r'(?:미니멈|미니엄|미니먼|최소|minimum)\s*(?:스테이|거주|계약|입주|stay)?\s*(?:기간)?' + _SEP + _N + r'\s*(개월|달|주|months?|weeks?)' + _NOT_AFTER, re.I),
         re.compile(_N + r'\s*(개월|달)\s*(?:이상\s*)?(?:미니멈|최소|minimum)', re.I),
         re.compile(_N + r'\s*(개월|달)\s*이상\s*(?:거주|계약|지내|사실|살)', re.I)]
NO_INSPECT = re.compile(
    r'(?:인스펙션|inspection|집\s*보기|방\s*보기|뷰잉|viewing).{0,12}(?:불가|안\s*됨|안\s*돼|어렵|not\s+(?:possible|available))'
    r'|선입금|입금\s*(?:먼저|부터|후\s*(?:인스펙션|방문|입주\s*확정|열쇠|키))'
    r'|(?:디파짓|본드|보증금|예약금|계약금)\s*(?:을|를)?\s*먼저\s*(?:보내|입금|주시|송금)'
    r'|(?:사진|영상)\s*(?:으로|만)\s*(?:보고\s*)?(?:계약|입금|송금)'
    r'|해외에\s*(?:있어|있어서|있습니다|거주).{0,20}(?:열쇠|키|입금|송금)', re.I)


def _num(x):
    return int(x) if x and x.isdigit() else KNUM.get(x or '', 0)


def _key_deposit(text, m):
    return bool(re.search(r'(?:키|열쇠|key)\s*$', text[max(0, m.start() - 6):m.start()], re.I))


def home_terms(text, pw):
    """Move-in terms written in the post (bond, rent cycle, notice, minimum stay) and the warning flags."""
    terms, ev, flags = {}, {}, []
    bw = bm = bd = None
    for rx in T_BOND_W:
        for m in rx.finditer(text):
            if not _key_deposit(text, m) and 0 < _num(m.group(1)) <= 12:
                bw, ev['t:bond'] = _num(m.group(1)), snippet(text, m)
                break
        if bw:
            break
    if not bw:
        for rx in T_BOND_M:
            for m in rx.finditer(text):
                n = _num(m.group(1)) or (1 if m.lastindex and m.lastindex >= 2 and m.group(2) else 0)
                if not _key_deposit(text, m) and 0 < n <= 6:
                    bm, ev['t:bond'] = n, snippet(text, m)
                    break
            if bm:
                break
    if not (bw or bm):
        for m in T_BOND_D.finditer(text):
            v = int((m.group(1) or m.group(2)).replace(',', '') or 0)
            if not _key_deposit(text, m) and 100 <= v <= 20000:
                bd, ev['t:bond'] = v, snippet(text, m)
                break
    if bw:
        terms['bond'] = f'{bw}주'
    elif bm:
        terms['bond'] = f'{bm}개월'
    elif bd:
        terms['bond'] = f'${bd:,}'
    month = pw * 52 / 12 if pw else None
    if (pw or 0) <= 900 and ((bw and bw >= 5) or (bm and bm >= 2) or (bd and month and bd > month * 1.05)):
        flags.append('bond_high')
        ev['!bond_high'] = ev['t:bond']
    for rx in T_PAY:
        m = rx.search(text)
        if m and 0 < int(m.group(1)) <= 8:
            terms['pay'] = f'{m.group(1)}주마다'
            ev['t:pay'] = snippet(text, m)
            break
    for rx in T_NOTICE:
        m = rx.search(text)
        if m and 0 < int(m.group(1)) <= 60:
            u = m.group(2).lower()
            terms['notice'] = m.group(1) + ('일' if u.startswith(('일', 'day')) else '주')
            ev['t:notice'] = snippet(text, m)
            break
    for rx in T_MIN:
        m = rx.search(text)
        if m and 0 < _num(m.group(1)) <= 24:
            u = m.group(2).lower()
            terms['min'] = f'{_num(m.group(1))}' + ('주' if u.startswith(('주', 'week')) else '개월')
            ev['t:min'] = snippet(text, m)
            break
    m = re.search(r'(\d{1,2})\s*주\s*(?:치\s*)?(?:렌트\s*)?(?:선불|선납|선지급|미리)|(\d)\s*weeks?\s*(?:rent\s*)?in advance', text, re.I)
    if m and int(m.group(1) or m.group(2)) > 2:
        flags.append('advance_high')
        ev['!advance_high'] = snippet(text, m)
    m = NO_INSPECT.search(text)
    if m:
        flags.append('no_inspect')
        ev['!no_inspect'] = snippet(text, m)
    return terms, flags, ev


def rehome(o):
    """Stored housing post under new rules: re-read terms and warnings from the stored title and opening lines
    (no new download). Warnings found earlier in the full text are kept."""
    terms, flags, ev = home_terms(f"{o.get('title', '')}\n{o.get('excerpt') or ''}", o.get('pw'))
    old = o.get('flags') or []
    return dict(o, terms={**terms, **(o.get('terms') or {})}, flags=old + [f for f in flags if f not in old],
                ev={**ev, **(o.get('ev') or {})}, rules=HOME_RULES)


def hb_home(url, page):
    ld = hb_ld(page, 'RealEstateListing')
    if not ld:
        return None
    lines = page_lines(page)
    title = re.sub(r'\s+', ' ', ld.get('name') or '').strip()
    body = text_of(ld.get('description', ''))
    text = f'{title}\n{body}'
    if HOME_SEEK.search(title) and not HOME_OFFER.search(title):
        return None                     # someone looking for a room, not offering one
    price_raw = after(lines, '금액')[:60]
    pw, unit = weekly_price(price_raw, text)
    room, ev = 'other', {}
    for src in (title, body[:400]):
        for k, rx in ROOM_RE:
            m = rx.search(src)
            if m and not (k == 'whole' and SHARE.search(f'{title} {body[:600]}')):
                room = k
                ev['room'] = snippet(src, m)
                break
        if room != 'other':
            break
    tags = []
    for k, rx in HOME_TAG_RE.items():
        m = rx.search(text)
        if m:
            tags.append(k)
            ev[k] = snippet(text, m)
    if 'bills' in tags and 'nobills' in tags:
        # "빌 미포함" also matches "빌 포함"? no — but both may appear in long posts; trust the price field
        tags.remove('bills' if re.search(HOME_TAGS['nobills'], price_raw, re.I) else 'nobills')
    terms, flags, tev = home_terms(text, pw)
    ev.update(tev)
    addr = ld.get('address') or {}
    imgs = hb_images(page, url.rsplit('/', 1)[-1], _ld_image(ld))
    return {'src': 'hojubada', 'id': 'hbh:' + url.rsplit('/', 1)[-1], 'url': url, 'title': title,
            'area': addr.get('addressLocality') or '', 'areaKo': after(lines, '지역'),
            'posted': hb_posted(lines), 'price': price_raw, 'pw': pw, 'unit': unit,
            'avail': after(lines, '입주 가능일')[:40], 'room': room, 'tags': tags, 'terms': terms, 'flags': flags, 'ev': ev,
            'excerpt': excerpt(body), 'rules': HOME_RULES, **({'img': imgs} if imgs else {})}


# ------------------------------------------------------------------ Flatmate Finders (rooms in share houses, English)
# robots.txt allows the room pages (checked 2026-12-11). Each run reads the first FF_PAGES list pages, then opens only
# listings that are new or whose list card changed, 3 s apart, one try each; a 403/429 stops the run and the
# previous listings are kept. Never stored: the occupants' age, gender, sexuality, names or "About occupants" text,
# or the age a listing asks for. The pages show no posting date, so a listing carries the date this app first saw it.
FF = 'https://www.flatmatefinders.com.au'
FF_PAGES = int(os.environ.get('FF_PAGES', '25'))
FF_MAX_FETCH = int(os.environ.get('FF_MAX_FETCH', '120'))
FF_GAP = 3.0
FF_RULES = 1        # raise when the parser changes: stored listings are read again (within FF_MAX_FETCH a day)
FF_IMG = 'https://assets.flatmatefinders.com.au/images/'
FF_LABELS = {'Home type', 'Home size', 'Parking', 'Rent amount', 'Date available', 'Bedroom size', 'Furniture',
             'Features', 'Security bond', 'Details'}
FF_SKIP = re.compile(r'^(?::|Disabled bedroom \(hidden\)|Enable This Bedroom|(?:View )?\d+ photos?|No photos?)$')
# sentences about who lives there (orientation, pronouns, ages) are left out of anything stored from the text;
# this drops some harmless sentences too ("straight to the city"), which is the safe side
FF_PERSONAL = re.compile(r'(?i)\b(?:gay|lesbian|queer|lgbt\w*|lgbtiq\w*|bi|bisexual|straight|trans|transgender|non[- ]?binary|'
                         r'pan(?:sexual)?|asexual|sexuality|orientation|pronouns?|she/her|he/him|they/them|'
                         r'\d{2}\s*(?:yo|y/o|years?[\s-]old|yrs?)|(?:early|mid|late)[\s-]?\d0s|in (?:my|our|their) \d0s|aged?\s*\d{2}|'
                         r'age\s*(?:groups?|ranges?|limits?|between|preferences?)|any\s+age)\b')


def ff_clean(text):
    parts = re.split(r'(?<=[.!?])\s+|\n+', text or '')
    return '\n'.join(x for x in parts if x.strip() and not FF_PERSONAL.search(x))
FF_TAGS = {'tram': r'\btrams?\b', 'train': r'\btrain(?:s|\s+station|\s+line)?\b|\bstation\b', 'gym': r'\bgym\b|\bswimming pool\b'}
FF_TAG_RE = {k: re.compile(p, re.I) for k, p in FF_TAGS.items()}


def mel_today():
    return (NOW + timedelta(hours=10)).strftime('%Y-%m-%d')   # the run is at 05:17-06:17 Melbourne time


def ff_get(url):
    try:
        return get(url, tries=1)
    except Exception as e:  # noqa: BLE001
        if re.search(r'HTTP Error (?:403|429)', str(e)):
            raise RuntimeError(f'Flatmate Finders refused the request ({e}); stopped') from e
        raise


def ff_list():
    """Cards on the first FF_PAGES list pages: id, path, suburb and a short hash of the card's price, home type
    and date (the occupants line is not part of it), used to see whether a stored listing changed."""
    cards, ids = [], set()
    for n in range(1, FF_PAGES + 1):
        if n > 1:
            time.sleep(FF_GAP)
        page = ff_get(f'{FF}/rooms/melbourne' + (f'?page={n}' if n > 1 else ''))
        got = 0
        for m in re.finditer(r'<a\s([^>]*\bclass="profitem"[^>]*)>(.*?)</a>', page, re.S):
            attrs = m.group(1)
            h = re.search(r'href="(/share-house-melbourne-[a-z0-9-]+-\d{4}-(\d+))"', attrs)
            sub = re.search(r'data-suburb="([^"]+)"', attrs)
            if not h or not sub or 'data-proftype="SharedHome"' not in attrs or h.group(2) in ids:
                continue
            ids.add(h.group(2))
            got += 1
            lines = page_lines(m.group(2))
            lines = lines[:lines.index('Occupants')] if 'Occupants' in lines else lines[:8]
            sig = '|'.join(l for l in lines if l != 'Free to message')
            cards.append({'id': h.group(2), 'path': h.group(1), 'suburb': html.unescape(sub.group(1)).strip(),
                          'sig': hashlib.sha1(sig.encode()).hexdigest()[:12]})
        if not got:
            break
    return cards


def ff_images(page):
    """Photos of this listing only: the hero gallery above "Similar listings", kept only when its count equals the
    page's own "View N photos" and its first photo is the page's og:image; otherwise none."""
    cut = page.find('class="similar-prof"')
    page = page[:cut] if cut > 0 else page
    a = page.find('owl-carousel owl-theme hero')
    if a < 0:
        return []
    hs = list(dict.fromkeys(re.findall(r'<div class="item"[^>]*\bdata-order="\d+"[^>]*>\s*<img\s[^>]*?io-path="images/([0-9a-f]{32})"', page[a:])))
    n = re.search(r'>\s*View\s+(\d+)\s+photos?\s*<', page)
    og = re.search(r'<meta property="og:image" content="https://assets\.flatmatefinders\.com\.au/images/([0-9a-f]{32})[?"]', page)
    if not hs or not og or og.group(1) != hs[0] or (int(n.group(1)) if n else 1) != len(hs):
        return []
    return [FF_IMG + h for h in hs]


def ff_fields(lines):
    """The listing's labelled fields: home-level ones, then one dict per "Bedroom N" (or "Room")."""
    head, rooms, cur, lab = {}, [], None, None
    i = lines.index('Home type') if 'Home type' in lines else len(lines)
    for l in lines[i:]:
        if l == 'Home Description':
            break
        if re.fullmatch(r'Bedroom \d+|Room', l):      # one-room listings say "Room"
            cur, lab = {}, 'Bedroom'
            rooms.append(cur)
        elif l in FF_LABELS:
            lab = l
        elif lab and not FF_SKIP.match(l):
            (head if cur is None else cur).setdefault(lab, []).append(l)
    return head, rooms


def ff_between(lines, start, stops):
    if start not in lines:
        return ''
    out = []
    for l in lines[lines.index(start) + 1:]:
        if l in stops:
            break
        out.append(l)
    return '\n'.join(out)


def ff_rent(vals):
    s = re.sub(r'\s+', ' ', ' '.join(vals)).strip()
    one = re.search(r'Singles\s*(.+?)(?=\s*Couples\b|$)', s)
    two = re.search(r'Couples\s*(.+)$', s)
    return (one.group(1).strip() if one else ''), (two.group(1).strip() if two else ''), s


def ff_home(url, page, card):
    lines = page_lines(page[:page.find('class="similar-prof"')] if 'class="similar-prof"' in page else page)
    head, rooms = ff_fields(lines)
    if not rooms or 'Rent amount' not in rooms[0]:
        return None
    r0 = rooms[0]
    v = lambda d, k: ' '.join(d.get(k, []))
    single, couple, rent_s = ff_rent(r0['Rent amount'])
    price_raw = single or couple
    pw, unit = weekly_price(price_raw)
    desc = ff_clean(ff_between(lines, 'Description of the home', {'Home features', 'Bills and expenses', 'Occupants Description'}))
    bills_txt = ff_clean(ff_between(lines, 'Bills and expenses', {'Occupants Description', 'Flatmate Preferences'}))
    details = ff_clean(v(r0, 'Details'))
    pref = lines[lines.index('Flatmate Preferences'):] if 'Flatmate Preferences' in lines else []
    gender = pref[pref.index('Gender') + 1:][:3] if 'Gender' in pref else []
    gender = next((g for g in gender if g != ':'), '')
    feats = r0.get('Features', [])
    ev, tags = {}, []

    def tag(k, label, value):
        tags.append(k)
        ev[k] = f'{label}: {value}'
    if re.search(r'\(incl\.?\s*bills\)', price_raw, re.I):
        tag('bills', 'Rent amount', price_raw)
    elif re.search(r'\(excl\.?\s*bills\)', price_raw, re.I):
        tag('nobills', 'Rent amount', price_raw)
    if re.fullmatch(r'Any gender', gender, re.I):
        tag('any', 'Flatmate Preferences · Gender', gender)
    elif re.search(r'\b(?:female|wom[ae]n)\b', gender, re.I):
        tag('female', 'Flatmate Preferences · Gender', gender)
    elif re.search(r'\b(?:male|m[ae]n)\b', gender, re.I):
        tag('male', 'Flatmate Preferences · Gender', gender)
    if couple:
        tag('couple', 'Rent amount · Couples', couple)
    if re.match(r'(?i)furnished', v(r0, 'Furniture')):
        tag('furnished', 'Furniture', v(r0, 'Furniture'))
    ens = next((f for f in feats if re.search(r'(?i)ensuite|en-suite|own bathroom|private bathroom', f)), '')
    if ens:
        tag('ensuite', 'Features', ens)
    park = v(head, 'Parking')
    if park and not re.match(r'(?i)no\b', park):
        tag('parking', 'Parking', park)
    text = f'{details}\n{desc}'.strip()
    for k, rx in FF_TAG_RE.items():
        m = rx.search(text)
        if m:
            tags.append(k)
            ev[k] = snippet(text, m)
    bed = v(r0, 'Bedroom')
    room = 'master' if ens else 'shared' if re.match(r'(?i)shared', bed) else 'single' if re.match(r'(?i)private', bed) else 'other'
    ev['room'] = f'Bedroom: {bed}' + (f' · {ens}' if ens else '')
    # terms: the listing's own fields win; the rest (notice, warning phrases) from its text
    terms, flags, tev = home_terms(f'{desc}\n{bills_txt}', pw)
    bond = v(r0, 'Security bond')
    m = re.match(r'(?i)(\d{1,2})\s*weeks?$', bond) or re.match(r'(?i)(\d{1,2}|one|a)\s*months?$', bond)
    if m:
        k = int(m.group(1)) if m.group(1).isdigit() else 1
        weeks = 'week' in bond.lower()
        flags = [f for f in flags if f != 'bond_high']
        tev.pop('!bond_high', None)
        terms['bond'] = f'{k}주' if weeks else f'{k}개월'
        tev['t:bond'] = f'Security bond: {bond}'
        if (pw or 0) <= 900 and ((weeks and k >= 5) or (not weeks and k >= 2)):
            flags.append('bond_high')
            tev['!bond_high'] = tev['t:bond']
    avail_raw = v(r0, 'Date available')
    m = re.search(r'(?i)\bfor\s+(\d{1,2})\s*(weeks?|wks?|months?|mths?)', avail_raw)
    if m:
        terms['min'] = m.group(1) + ('주' if m.group(2).lower().startswith('w') else '개월')
        tev['t:min'] = f'Date available: {avail_raw}'
    ev.update(tev)
    t = re.search(r'<title>([^<]*)</title>', page)
    kind = re.search(r'\|\s*\$[^,|]*,\s*([^|]+?)\s*\|', html.unescape(t.group(1))) if t else None
    kind = kind.group(1) if kind else ' '.join(x for x in (v(head, 'Home size'), v(head, 'Home type')) if x)
    n = len(rooms)
    facts = [['집', ' · '.join(x for x in (v(head, 'Home type'), v(head, 'Home size')) if x)], ['주차', park]]
    for k, r in enumerate(rooms[:3], 1):
        pre = f'방 {k} ' if n > 1 else ''
        facts += [[f'{pre}방'.strip(), v(r, 'Bedroom')], [f'{pre}렌트', ff_rent(r.get('Rent amount', []))[2]],
                  [f'{pre}입주 가능', v(r, 'Date available')], [f'{pre}방 크기', v(r, 'Bedroom size')],
                  [f'{pre}가구', v(r, 'Furniture')], [f'{pre}방 특징', ', '.join(r.get('Features', []))],
                  [f'{pre}본드', v(r, 'Security bond')]]
    if gender:
        facts.append(['원하는 사람 성별', gender])
    imgs = ff_images(page)
    return {'src': 'ffinders', 'id': 'ff:' + card['id'], 'url': url,
            'title': f"{card['suburb']} 쉐어하우스 · {kind}" + (f' · 방 {n}개' if n > 1 else ''),
            'area': card['suburb'], 'areaKo': '', 'price': price_raw, 'pw': pw, 'unit': unit,
            'avail': re.sub(r'(?i)\s+for\s+.*$', '', avail_raw)[:40], 'room': room, 'tags': tags, 'terms': terms,
            'flags': flags, 'ev': ev, 'excerpt': excerpt(text.strip()), 'facts': [f for f in facts if f[1]],
            'lang': 'en', 'rules': HOME_RULES, 'ffc': card['sig'], 'ffr': FF_RULES,
            **({'img': imgs[:HB_IMG_MAX]} if imgs else {}), **({'imgN': len(imgs)} if len(imgs) > HB_IMG_MAX else {})}


def src_ffinders(prev):
    old = {r['id']: r for r in prev if r.get('src') == 'ffinders'}
    cards = ff_list()
    log(f'ffinders: {len(cards)} listings on the first {FF_PAGES} list pages')
    out, fetched = [], 0
    for c in cards:
        o = old.get('ff:' + c['id'])
        if o and o.get('ffc') == c['sig'] and o.get('ffr') == FF_RULES:
            out.append(dict(o, rules=HOME_RULES))       # unchanged card: not opened again
            continue
        ll = geocode(c['suburb'])
        if ll and km(CBD, ll) > MAX_KM:
            continue                                  # too far from the city: not opened
        if fetched >= FF_MAX_FETCH:
            if o:
                out.append(o)                         # changed, over today's limit: old copy until tomorrow
            continue
        time.sleep(FF_GAP)
        try:
            page = ff_get(FF + c['path'])
            fetched += 1
        except RuntimeError:
            raise
        except Exception as e:  # noqa: BLE001
            log('  fail', c['path'], e)
            if o:
                out.append(o)
            continue
        rec = ff_home(FF + c['path'], page, c)
        if not rec:
            log('  ffinders: could not read', c['path'])
            continue
        rec['seen'] = (o or {}).get('seen') or mel_today()
        rec['posted'] = rec['seen']
        out.append(rec)
    log(f'ffinders: fetched {fetched}, kept {len(out)}')
    return out


# ------------------------------------------------------------------ Employment Hero
def src_employmenthero():
    out, page, pages = [], 1, 1
    while page <= pages and page <= 20:
        q = {'item_per_page': 50, 'sort': 'date_posted', 'date_posted': 30, 'radius': 10}
        if page > 1:
            q['page'] = page
            time.sleep(10)          # robots.txt Crawl-delay: 10
        h = get('https://employmenthero.com/jobs/melbourne-vic/?' + urllib.parse.urlencode(q))
        m = re.search(r'<script[^>]*id="wp-script-module-data-@wordpress/interactivity"[^>]*>(.*?)</script>', h, re.S)
        if not m:
            raise RuntimeError('job data block not found on listing page')
        st = json.loads(m.group(1))['state']['jobListState']
        pages = int(st.get('totalPages') or 1)
        for j in st.get('jobs', []):
            if j.get('remote') or (j.get('workplace_type') or '').lower() == 'remote':
                continue
            title = re.sub(r'\s+', ' ', j.get('title') or '').strip()
            body = text_of(j.get('description') or '')
            pay = '' if j.get('hide_pay_rate') else re.sub(r'^[\s•]+|[\s•]+$', '', j.get('formatted_salary_range') or '')
            rate = {'Hour': '시간', 'Annum': '연', 'Day': '일', 'Week': '주', 'Month': '월'}.get(j.get('salary_rate_name') or '')
            if pay and rate:
                pay += ' / ' + rate
            rec = {'src': 'employmenthero', 'id': 'eh:' + str(j.get('id')), 'url': j.get('jobUrl') or '',
                   'title': title, 'org': (j.get('organisation_name') or '').strip(),
                   'area': re.sub(r',?\s*Victoria\s*\d*$', '', j.get('vendor_location_name') or '').strip(),
                   'posted': j.get('created_at'), 'until': None,
                   'type': norm_type(j.get('employment_type_name'), title), 'pay': pay[:80], 'lang': 'en',
                   'level': j.get('experience_level_name') or ''}
            if rec['url']:
                out.append(finish_job(rec, body))
        log(f'employmenthero: page {page}/{pages}, {len(out)} jobs')
        page += 1
    return out


# ------------------------------------------------------------------ Crown (Workday)
def crown_posted(s):
    s = (s or '').lower()
    m = re.search(r'(\d{1,2}) (\w{3}) (\d{4})', s)
    if m:
        try:
            return datetime.strptime(m.group(0), '%d %b %Y').strftime('%Y-%m-%dT00:00:00Z')
        except ValueError:
            return None
    if 'today' in s:
        return NOW.strftime('%Y-%m-%dT00:00:00Z')
    if 'yesterday' in s:
        return (NOW - timedelta(days=1)).strftime('%Y-%m-%dT00:00:00Z')
    m = re.search(r'(\d+)\+? days ago', s)
    return (NOW - timedelta(days=int(m.group(1)))).strftime('%Y-%m-%dT00:00:00Z') if m else None


def crown_sitemap(prev):
    """Fallback when the Workday API refuses us: the careers sitemap lists every open job (no dates or pay).
    Jobs we already know keep their details; new ones get a title from the URL and today's date as first seen."""
    site = 'https://crownresorts.wd3.myworkdayjobs.com/crown_careers'
    xml = get(site + '/siteMap.xml', tries=1)
    known = {p['url']: p for p in prev if p.get('src') == 'crown'}
    out = []
    for url in re.findall(r'<loc>(' + re.escape(site) + r'/job/Melbourne/[^<]+)</loc>', xml):
        if url in known:
            out.append(finish_job(dict(known[url]), ''))   # Crown posts have no body here: re-tag with today's rules
            continue
        slug = url.rsplit('/', 1)[-1]
        rid = re.search(r'_(R\d+(?:-\d+)?)$', slug)
        title = re.sub(r'_R\d+(?:-\d+)?$', '', slug).replace('---', ' - ').replace('-', ' ')
        rec = {'src': 'crown', 'id': 'crown:' + (rid.group(1) if rid else slug), 'url': url, 'title': title,
               'org': 'Crown Melbourne', 'area': 'Southbank', 'posted': iso(NOW), 'until': None,
               'type': norm_type('', title), 'pay': '', 'lang': 'en', 'place': 'crown', 'seen': True}
        out.append(finish_job(rec, ''))
    log(f'crown: API refused, read {len(out)} Melbourne roles from the sitemap')
    return out


def src_crown(prev=()):
    # Crown's site sits behind Cloudflare, which answers some automated clients with 429. We do not work around that:
    # one try at the search API, one at the sitemap, and otherwise run_source keeps yesterday's Crown jobs.
    try:
        return crown_api()
    except Exception as e:  # noqa: BLE001
        log('crown: API failed', e)
        return crown_sitemap(prev)


def crown_api():
    api = 'https://crownresorts.wd3.myworkdayjobs.com/wday/cxs/crownresorts/crown_careers/jobs'
    site = 'https://crownresorts.wd3.myworkdayjobs.com/crown_careers'
    posts, offset, total = [], 0, 1
    while offset < total and offset < 300:
        body = json.dumps({'appliedFacets': {}, 'limit': 20, 'offset': offset, 'searchText': 'Melbourne'}).encode()
        d = json.loads(get(api, data=body, headers={'Content-Type': 'application/json', 'Accept': 'application/json'}, tries=1))
        if offset == 0:
            total = d.get('total', 0)
        posts += d.get('jobPostings', [])
        offset += 20
        time.sleep(4)
    out = []
    for p in posts:
        if 'melbourne' not in (p.get('locationsText') or '').lower():
            continue
        path = p.get('externalPath') or ''
        title = re.sub(r'\s+', ' ', p.get('title') or '').strip()
        rec = {'src': 'crown', 'id': 'crown:' + ((p.get('bulletFields') or [path])[0]), 'url': site + path,
               'title': title, 'org': 'Crown Melbourne', 'area': 'Southbank', 'posted': crown_posted(p.get('postedOn')),
               'until': None, 'type': norm_type('', title), 'pay': '', 'lang': 'en', 'place': 'crown'}
        out.append(finish_job(rec, ''))
    log(f'crown: {len(out)} Melbourne roles of {len(posts)} results')
    return out


ACM = 'https://careers.artscentremelbourne.com.au'


NGV = 'https://careers.ngv.vic.gov.au'


def src_artscentre():
    return arts_careers(ACM, 'artscentre', 'acm', 'Arts Centre Melbourne', 'Southbank')


def src_ngv():
    return arts_careers(NGV, 'ngv', 'ngv', 'National Gallery of Victoria', 'Southbank')


def arts_careers(base, src, pre, org, area):
    """Careers sites of Arts Centre Melbourne and the NGV (same platform): the sitemap lists the open jobs and
    each job page carries a JobPosting. Both robots.txt files allow /jobs/ pages with Crawl-delay: 5."""
    xml = get(base + '/sitemap.xml')
    urls = re.findall(r'<loc>(' + re.escape(base) + r'/jobs/[^<]+)</loc>', xml)
    urls = [u for u in urls if not re.search(r'/jobs/search', u)]
    out = []
    for url in urls:
        time.sleep(5)
        try:
            page = get(url)
        except Exception as e:  # noqa: BLE001
            log('  fail', url, e)
            continue
        d = None
        for blob in re.findall(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>', page, re.S):
            try:
                x = json.loads(blob)
            except ValueError:
                continue
            if isinstance(x, dict) and x.get('@type') == 'JobPosting':
                d = x
                break
        if not d:
            continue
        body = text_of(d.get('description', ''))
        pay = ''
        for line in body.split('\n'):              # the paragraph that states the pay, around the first "$"
            m = re.search(r'\$\s?\d', line)
            if m:
                k = m.start()
                pay = re.sub(r'\s+', ' ', line[max(0, k - 40):k + 60]).strip(' .,')
                if k > 40:
                    pay = pay.split(' ', 1)[-1]        # don't start mid-word
                break
        title = re.sub(r'\s+', ' ', d.get('title') or '').strip()
        rec = {'src': src, 'id': pre + ':' + url.rsplit('/', 1)[-1][-60:], 'url': url, 'title': title,
               'org': org, 'area': area, 'posted': d.get('datePosted'),
               'until': d.get('validThrough'), 'type': norm_type(d.get('employmentType') or '', f'{title}\n{body[:400]}'),
               'pay': pay, 'lang': 'en'}
        out.append(finish_job(rec, body))
    log(f'{src}: {len(out)} jobs of {len(urls)} in sitemap')
    return out


# ------------------------------------------------------------------ Melbourne International Comedy Festival jobs
# robots.txt has no Disallow (checked 2026-12-11). One page lists the open roles with start, end and closing time;
# each role's Position Description PDF states the training dates, hours, place and rate of pay. Read once a day,
# 3 s apart; a PDF already read (same address) is not downloaded again.
MICF = 'https://www.comedyfestival.com.au/about-us/work-with-us'
MICF_ORG = 'Melbourne International Comedy Festival'
MONTHS = {m: i for i, m in enumerate(['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august',
                                      'september', 'october', 'november', 'december'], 1)}
_DATE = r'(\d{1,2})\s*(January|February|March|April|May|June|July|August|September|October|November|December)\s*(\d{4})'


def get_bytes(url, timeout=40):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=timeout) as r:
        return r.read(4_000_000)


def pdf_text(b):
    """Text of a PDF (stdlib only): inflate the streams and map glyph codes through each font's ToUnicode map.
    Word spacing is unreliable, so callers match on the text with all white space removed."""
    obs = {int(m.group(1)): m.group(2) for m in re.finditer(rb'(\d+)\s+0\s+obj(.*?)endobj', b, re.S)}

    def stream(body):
        m = re.search(rb'stream\r?\n(.*?)\r?\nendstream', body, re.S)
        if not m:
            return None
        try:
            return zlib.decompress(m.group(1)) if b'FlateDecode' in body[:m.start()] else m.group(1)
        except zlib.error:
            return None

    def cmap(data):
        mp, w = {}, 1
        for blk in re.findall(rb'beginbfchar(.*?)endbfchar', data, re.S):
            for a, u in re.findall(rb'<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>', blk):
                w = len(a) // 2
                mp[int(a, 16)] = bytes.fromhex(u.decode()).decode('utf-16-be', 'replace')
        for blk in re.findall(rb'beginbfrange(.*?)endbfrange', data, re.S):
            for a, z, u in re.findall(rb'<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>', blk):
                w = len(a) // 2
                for k in range(int(a, 16), min(int(z, 16), int(a, 16) + 5000) + 1):
                    mp[k] = chr(int(u, 16) + k - int(a, 16))
        return mp, w

    fonts, names = {}, {}
    for n, body in obs.items():
        m = re.search(rb'/ToUnicode\s+(\d+)\s+0\s+R', body)
        if m and int(m.group(1)) in obs:
            st = stream(obs[int(m.group(1))])
            if st:
                fonts[n] = cmap(st)
        for fd in re.findall(rb'/Font\s*<<(.*?)>>', body, re.S):
            for nm, num in re.findall(rb'/([A-Za-z0-9_.+-]+)\s+(\d+)\s+0\s+R', fd):
                names[nm] = int(num)

    def dec(raw, cur):
        mp, w = cur
        if not mp:
            return raw.decode('latin-1')
        return ''.join(mp.get(int.from_bytes(raw[i:i + w], 'big'), '') for i in range(0, len(raw), w))

    def lit(x):
        x = re.sub(rb'\\([nrtbf()\\])', lambda m: {b'n': b'\n', b'r': b'', b't': b' ', b'b': b'', b'f': b''}.get(m.group(1), m.group(1)), x)
        return re.sub(rb'\\(\d{1,3})', lambda m: bytes([int(m.group(1), 8) & 255]), x)

    out = []
    for body in obs.values():
        st = stream(body)
        if not st or b'BT' not in st:
            continue
        cur = ({}, 1)
        for t in re.finditer(rb'/([A-Za-z0-9_.+-]+)\s+[\d.]+\s+Tf|\[(.*?)\]\s*TJ|<([0-9A-Fa-f]*)>\s*Tj|\(((?:[^()\\]|\\.)*)\)\s*Tj', st, re.S):
            if t.group(1):
                cur = fonts.get(names.get(t.group(1)), ({}, 1))
            elif t.group(2) is not None:
                for h, l_, _n in re.findall(rb'<([0-9A-Fa-f]*)>|\(((?:[^()\\]|\\.)*)\)|(-?\d+\.?\d*)', t.group(2)):
                    out.append(dec(bytes.fromhex(h.decode()), cur) if h else dec(lit(l_), cur) if l_ else '')
            elif t.group(3) is not None:
                out.append(dec(bytes.fromhex(t.group(3).decode()), cur))
            else:
                out.append(dec(lit(t.group(4)), cur))
            out.append(' ')
    return ''.join(out)


def micf_date(s):
    m = re.search(_DATE, s or '', re.I)
    return f'{int(m.group(3)):04d}-{MONTHS[m.group(2).lower()]:02d}-{int(m.group(1)):02d}' if m else ''


def micf_close(s):
    """'11.59pm AEDT, Sunday 3 January 2027' -> UTC ISO time; '' when the text is not in that form."""
    d = micf_date(s)
    t = re.search(r'(\d{1,2})[.:](\d{2})\s*(am|pm)\s*(AEDT|AEST)', s or '', re.I)
    if not d or not t:
        return ''
    h = int(t.group(1)) % 12 + (12 if t.group(3).lower() == 'pm' else 0)
    tz = timezone(timedelta(hours=11 if t.group(4).upper() == 'AEDT' else 10))
    y, mo, da = map(int, d.split('-'))
    return iso(datetime(y, mo, da, h, int(t.group(2)), tzinfo=tz))


def micf_pd(text):
    """Fields of a Position Description; matched on the text without white space (the PDF splits words)."""
    ns = re.sub(r'\s+', '', text)
    labels = ['Positiontitle', 'Employer', 'Reportsto', 'Trainingdates', 'Startdate', 'Finishdate', 'Hoursofwork',
              'Placeofwork', 'RateofPay']

    def field(lab):
        i = ns.find(lab)
        if i < 0:
            return ''
        rest = ns[i + len(lab):]
        ends = [rest.find(x) for x in labels + ['MELBOURNEINTERNATIONAL', 'POSITIONSUMMARY'] if x != lab and rest.find(x) > 0]
        return rest[:min(ends)] if ends else rest[:200]
    dates = lambda f: [f'{int(y):04d}-{MONTHS[m.lower()]:02d}-{int(d):02d}' for d, m, y in re.findall(_DATE, f, re.I)]
    # the hourly rate is written in different places by different forms ("Rate of Pay $34.45 base hourly rate",
    # "Casual as rostered at $39.15 p/h", two levels "@ $38.00 p/h - LPA5 ... @ $39.15 p/h LPA6"); salaried roles state none
    rates = sorted({float(x) for x in re.findall(r'\$(\d{2,3}\.\d{2})(?:basehourly|hourly|p/h|perhour|anhour)', ns, re.I)})
    hours = field('Hoursofwork')
    lvl = re.search(r'LivePerformanceAward(?:\d{4}/\d{4},?)?(Production(?:&|and)SupportStaff)?,?Level(\d)', ns) or re.search(r'LPALevel(\d)()', ns)
    award = ''
    if lvl and lvl.re.pattern.startswith('LPA'):
        lv = sorted(set(re.findall(r'LPALevel(\d)', ns)))
        award = 'Live Performance Award Level ' + ('~'.join([lv[0], lv[-1]]) if len(lv) > 1 else lv[0])
    elif lvl:
        award = 'Live Performance Award' + (' (Production & Support Staff)' if lvl.group(1) else '') + f' Level {lvl.group(2)}'
    place = field('Placeofwork')
    return {'train': dates(field('Trainingdates')), 'start': (dates(field('Startdate')) or [''])[0],
            'end': (dates(field('Finishdate')) or [''])[0],
            'casual': bool(re.search(r'(?i)casual', hours) or 'Casualasrostered' in ns),
            'rostered': bool(re.search(r'(?i)rostered', hours) or 'asrostered' in ns),
            'cbd': bool(re.search(r'MelbourneCBD|MelbourneTownHall', place)),
            'rate': '–'.join(f'{x:.2f}' for x in (rates[:1] if len(rates) == 1 else [rates[0], rates[-1]])) if rates else '',
            'loading': 'includingcasualloading' in ns.lower().replace('-', ''),
            'award': award}


def micf_blocks(page):
    """Role blocks on the page: title, start, end, closing text, description text, PDF and form links."""
    out = []
    heads = list(re.finditer(r'<h4>(.*?)</h4>(?=\s*<p>\s*<strong>\s*START DATE)', page, re.S))
    for k, h in enumerate(heads):
        body = page[h.end():heads[k + 1].start() if k + 1 < len(heads) else len(page)]
        body = body.split('Apply now')[0]
        lines = page_lines(body)
        val = lambda lab: next((re.sub(r'^[A-Z ]+:\s*', '', l) or (lines[i + 1] if i + 1 < len(lines) else '')
                                for i, l in enumerate(lines) if l.upper().startswith(lab + ':')), '')
        desc = [l for l in lines if len(l) > 90 and not re.search(r'(?i)available and based in Melbourne|^applications close|^expression of interest', l)][:4]
        req = next((l for l in lines if re.search(r'(?i)available and based in Melbourne', l)), '')
        ci = next((i for i, l in enumerate(lines) if re.match(r'(?i)(?:selection criteria|desired experience):?$', l)), None)
        crit = []
        for l in (lines[ci + 1:] if ci is not None else []):
            if l.endswith('Position Description') or l.startswith('Position Descriptions') or l == 'PDF':
                break
            crit.append(l)
        pdfs = []
        for a in re.finditer(r'<a href="(https://[^"]+\.pdf)"[^>]*>(.*?)</a>', body, re.S):
            nm = next((l for l in page_lines(a.group(2)) if l.endswith('Position Description')), '')
            if nm:   # a PDF is used only with its own label, so a role never gets another role's description
                pdfs.append((a.group(1), re.sub(r'\s*[-–]\s*Position Description$', '', nm)))
        form = re.search(r'href="(https://airtable\.com/[^"]+/form)"', body)
        out.append({'title': page_lines(h.group(1))[-1] if page_lines(h.group(1)) else '',
                    'start': micf_date(val('START DATE')), 'end': micf_date(val('END DATE')),
                    'closeTxt': val('APPLICATIONS CLOSE'), 'close': micf_close(val('APPLICATIONS CLOSE')),
                    'desc': desc, 'req': req, 'crit': crit, 'pdfs': list(dict.fromkeys(pdfs)), 'form': form.group(1) if form else ''})
    return out


def src_micf(prev):
    old = {r.get('pd'): r for r in prev if r.get('src') == 'micf' and r.get('pd')}
    page = get(MICF, tries=1)
    blocks = micf_blocks(page)
    log(f'micf: {len(blocks)} role groups on the page')
    out, fetched = [], 0
    for b in blocks:
        roles = b['pdfs'] or [('', b['title'])]
        for pd_url, name in roles:
            o = old.get(pd_url) if pd_url else None
            pd = (o or {}).get('pdf')
            if pd_url and pd is None:
                time.sleep(3)
                try:
                    pd = micf_pd(pdf_text(get_bytes(pd_url)))
                    fetched += 1
                except Exception as e:  # noqa: BLE001
                    log('  micf pdf fail', pd_url, e)      # not stored: tried again tomorrow
            keep_pd = pd is not None
            pd = pd or {}
            start, end = pd.get('start') or b['start'], pd.get('end') or b['end']
            dates = {k: v for k, v in {'train': pd.get('train') or [], 'start': start, 'end': end,
                                       'close': b['close'], 'closeTxt': b['closeTxt']}.items() if v}
            rate = pd.get('rate')
            pay = '$' + rate.replace('–', '–$') + ' per hour' + (' incl. casual loading' if pd.get('loading') else '') if rate else ''
            body = '\n'.join(b['desc'] + ([b['req']] if b['req'] else []))
            slug = re.sub(r'[^a-z0-9]+', '-', (pd_url.rsplit('/', 1)[-1] if pd_url else name).lower()).strip('-')[:60]
            rec = {'src': 'micf', 'id': 'micf:' + slug, 'url': MICF, 'title': name or b['title'], 'org': MICF_ORG,
                   'area': 'Melbourne CBD' if pd.get('cbd') else 'Melbourne', 'posted': (o or {}).get('posted') or mel_today(),
                   'until': b['close'] or None, 'type': '캐주얼' if pd.get('casual') or re.search(r'(?i)casual', name) else '',
                   'pay': pay, 'lang': 'en', 'dates': dates, **({'pdf': pd} if keep_pd and pd_url else {}),
                   **({'pd': pd_url} if pd_url else {}), **({'apply': b['form']} if b['form'] else {}),
                   **({'payNote': pd['award']} if pd.get('award') else {}), **({'roster': True} if pd.get('rostered') else {}),
                   **({'stay': True} if re.search(r'(?i)available and based in Melbourne for the duration', b['req']) else {})}
            rec = finish_job(rec, f"{b['title']}\n{body}")
            rec['cat'] = 'events'          # festival venue, box office and crew roles
            sup = next((x for x in b['crit'] if re.search(r'(?i)experience in (?:staff )?supervision|supervising staff', x)), '')
            if sup and 'senior' not in rec['tags']:   # the role asks for experience running staff
                rec['tags'].append('senior')
                rec['ev']['senior'] = sup[:160]
            out.append(rec)
    log(f'micf: {len(out)} roles, {fetched} PDFs read')
    return out


# ------------------------------------------------------------------ Adzuna (official API) — not in use
# 2026-12-11: after signing up, Adzuna gives only 25 test calls; regular use needs a card and a paid plan. The owner
# wants no costs, so no keys are set and this source stays off. The code is kept so it works if a plan is ever bought.
# Adzuna's API terms allow "Personal job search" and "Publishing Adzuna ad listings". Each shown ad carries the word
# "Adzuna" (at least 116 x 23 px) linked to adzuna.com.au, and the job link is Adzuna's own redirect_url, so every
# click goes through Adzuna; we never open the advertisers' pages. Keys come from GitHub Secrets; without them the
# source is off and no Adzuna data is kept (the terms ask for the data to be removed when use ends).
ADZ_ID = os.environ.get('ADZUNA_APP_ID', '').strip()
ADZ_KEY = os.environ.get('ADZUNA_APP_KEY', '').strip()
ADZ_QUERIES = [   # first-job roles for a working holiday; at most 3 pages each = 9 requests a day
    'barista waiter waitress waitstaff bartender kitchenhand cook chef cafe hospitality',
    'retail cashier housekeeping housekeeper cleaner warehouse picker packer labourer',
    'receptionist usher events promotions ambassador',
]
ADZ_PAGES = 3


def adz_pay(r):
    """The pay written in the ad; Adzuna's own estimate (salary_is_predicted = 1) is not shown."""
    if str(r.get('salary_is_predicted', '1')) != '0':
        return ''
    v = [x for x in (r.get('salary_min'), r.get('salary_max')) if isinstance(x, (int, float)) and x > 0]
    if not v:
        return ''
    hourly = max(v) < 300
    f = (lambda x: ('$%.2f' % x).replace('.00', '')) if hourly else (lambda x: f'${x:,.0f}')
    s = f(v[0]) if len(v) == 1 or v[0] == v[-1] else f'{f(v[0])} - {f(v[-1])}'
    return s + (' / 시간' if hourly else ' / 연' if max(v) >= 15000 else '')


def adz_get(page, what):
    q = {'app_id': ADZ_ID, 'app_key': ADZ_KEY, 'results_per_page': 50, 'what_or': what, 'where': 'Melbourne',
         'distance': 40, 'max_days_old': 30, 'sort_by': 'date', 'content-type': 'application/json'}
    try:
        return json.loads(get(f'https://api.adzuna.com/v1/api/jobs/au/search/{page}?' + urllib.parse.urlencode(q), tries=1))
    except Exception as e:  # noqa: BLE001
        # the request URL carries the key: report only the error type and status, never the URL
        raise RuntimeError(f'Adzuna API request failed: {type(e).__name__} {str(e)[:60]}') from None


def adz_job(r):
    rid, url = str(r.get('id') or ''), r.get('redirect_url') or ''
    if not rid or not url.startswith('https://'):
        return None
    area_l = [a for a in ((r.get('location') or {}).get('area') or []) if a]
    if len(area_l) >= 2 and area_l[1] != 'Victoria':
        return None
    title = re.sub(r'\s+', ' ', text_of(r.get('title') or '')).strip()
    body = text_of(r.get('description') or '')
    ct, ctype = r.get('contract_time') or '', r.get('contract_type') or ''
    t0 = {'full_time': 'FULL_TIME', 'part_time': 'PART_TIME'}.get(ct) or ('CONTRACTOR' if ctype == 'contract' else '')
    rec = {'src': 'adzuna', 'id': 'adz:' + rid, 'url': url, 'title': title,
           'org': ((r.get('company') or {}).get('display_name') or '').strip(),
           'area': area_l[-1] if len(area_l) >= 4 else 'Melbourne', 'posted': r.get('created'),
           'type': norm_type(t0, f'{title}\n{body[:400]}'), 'pay': adz_pay(r), 'lang': 'en'}
    return finish_job(rec, body)


def src_adzuna():
    out, seen = [], set()
    for what in ADZ_QUERIES:
        for page in range(1, ADZ_PAGES + 1):
            time.sleep(2)
            rs = adz_get(page, what).get('results') or []
            for r in rs:
                j = adz_job(r)
                if j and j['id'] not in seen:
                    seen.add(j['id'])
                    out.append(j)
            if len(rs) < 50:
                break
    log(f'adzuna: {len(out)} jobs')
    return out


def adz_off(meta):
    meta.pop('adzuna', None)   # not in use: leave it out of the sources list
    log('adzuna: off (no key)')
    return []


# ------------------------------------------------------------------ main
def hb_paused(prev_items, prev_meta, days, meta):
    cutoff = (NOW - timedelta(days=days)).strftime('%Y-%m-%d')
    got = [dict(r) for r in prev_items if r.get('src') == 'hojubada' and (r.get('posted') or r.get('lastmod') or '')[:10] >= cutoff]
    for r in got:
        if 'cat' in r:      # job posts: today's category rules from the title and the stored opening lines
            r['cat'] = classify(r['title'], r.get('excerpt') or '')
    last = (prev_meta or {}).get('lastAt') or (prev_meta or {}).get('checkedAt')
    meta['hojubada'] = {'ok': False, 'paused': True, 'error': HB_PAUSE, 'count': len(got), 'lastAt': last}
    log(f'hojubada: paused, kept {len(got)} earlier posts from the last {days} days')
    return got


def run_source(name, fn, prev_items, meta):
    t0 = time.time()
    try:
        got = fn()
        meta[name] = {'ok': True, 'count': len(got), 'checkedAt': iso(datetime.now(timezone.utc)), 'secs': round(time.time() - t0)}
        return got
    except Exception as e:  # noqa: BLE001
        log(f'{name} FAILED: {e!r} — keeping the previous run\'s posts')
        got = [r for r in prev_items if r.get('src') == name.split('/')[0]]
        meta[name] = {'ok': False, 'error': str(e)[:200], 'count': len(got)}
        return got


def _norm(t):
    return re.sub(r'[^0-9a-z가-힣]', '', (t or '').lower())


def collapse_reposts(items, org_key):
    """Posters re-upload the same ad every few days. Keep the newest copy (items are sorted newest first)
    and count the older ones; two posts are the same ad when poster+title or poster+opening text match."""
    keep, idx = [], {}
    for x in items:
        org = _norm(x.get(org_key)) if org_key else ''
        t, e = _norm(x.get('title')), _norm(x.get('excerpt'))[:60]
        if x.get('src') == 'ffinders':  # one listing per id on that site
            keys = []
        elif x.get('src') != 'hojubada':  # company boards: only an exact repeat (same title, place) is a copy
            keys = [(x.get('src'), org, 'ta', t + '|' + _norm(x.get('area')))]
        elif org:   # same poster: a matching title or a matching opening is enough
            keys = [(x.get('src'), org, 't', t), (x.get('src'), org, 'e', e)]
        else:     # poster unknown: generic titles like "쉐어생 구합니다" repeat across people, so need both
            keys = [(x.get('src'), '', 'te', t + '|' + e)] if t and e else []
        keys = [k for k in keys if len(k[3]) >= 8]
        hit = next((idx[k] for k in keys if k in idx), None)
        if hit is not None:
            hit['reposts'] = hit.get('reposts', 0) + 1
            continue
        x.pop('reposts', None)
        for k in keys:
            idx[k] = x
        keep.append(x)
    return keep


def main():
    os.makedirs(DATA, exist_ok=True)
    pj, ph = load_json(JOBS, {}), load_json(HOMES, {})
    pjobs, phomes = pj.get('jobs', []), ph.get('homes', [])
    which = set((os.environ.get('ONLY') or 'jobs,homes').split(','))

    if 'jobs' in which:
        meta, raw = {}, []
        raw += (run_source('hojubada', lambda: hb_collect('jobs', HB_JOB_DAYS, pjobs, hb_job), pjobs, meta) if HOJUBADA
                else hb_paused(pjobs, pj.get('sources', {}).get('hojubada'), HB_JOB_DAYS, meta))
        raw += run_source('employmenthero', src_employmenthero, pjobs, meta)
        raw += run_source('crown', lambda: src_crown(pjobs), pjobs, meta)
        raw += run_source('artscentre', src_artscentre, pjobs, meta)
        raw += run_source('ngv', src_ngv, pjobs, meta)
        raw += run_source('micf', lambda: src_micf(pjobs), pjobs, meta)
        raw += run_source('adzuna', src_adzuna, pjobs, meta) if ADZ_ID and ADZ_KEY else adz_off(meta)
        jobs, seen = [], set()
        for j in raw:
            u = parse_dt(j.get('until'))
            if (u and u < NOW) or j['id'] in seen:
                continue
            seen.add(j['id'])
            if j.get('place') == 'crown':
                j['ll'] = [-37.8240922, 144.9574598, 'place']
            elif not place_job(j):
                continue
            jobs.append(j)
        # an Adzuna ad that we already have straight from the employer's board (same title and employer) is dropped
        direct = {(_norm(j['title']), _norm(j.get('org'))) for j in jobs if j.get('src') != 'adzuna'}
        n0 = len(jobs)
        jobs = [j for j in jobs if j.get('src') != 'adzuna' or (_norm(j['title']), _norm(j.get('org'))) not in direct]
        log(f'jobs: {n0 - len(jobs)} Adzuna copies of ads we read directly')
        jobs.sort(key=lambda j: j.get('posted') or '', reverse=True)
        n0 = len(jobs)
        jobs = collapse_reposts(jobs, 'org')
        log(f'jobs: {n0 - len(jobs)} re-posted copies folded into their newest post')
        save_json(JOBS, {'generatedAt': iso(NOW), 'minWage': {'pt': MIN_PT, 'casual': MIN_CASUAL, 'from': '2026-07-01'},
                         'sources': meta, 'jobs': jobs})
        cats = {}
        for j in jobs:
            cats[j['cat']] = cats.get(j['cat'], 0) + 1
        log(f'jobs: wrote {len(jobs)}', json.dumps(cats))
        hb_save_seen('jobs', {j['url'] for j in jobs if j.get('src') == 'hojubada'})

    if 'homes' in which:
        meta = {}
        raw = (run_source('hojubada', lambda: hb_collect('housing', HB_HOME_DAYS, phomes, hb_home), phomes, meta) if HOJUBADA
               else hb_paused(phomes, ph.get('sources', {}).get('hojubada'), HB_HOME_DAYS, meta))
        raw += run_source('ffinders', lambda: src_ffinders(phomes), phomes, meta)
        homes = []
        for h in raw:
            h['pw'], h['unit'] = weekly_price(h.get('price', ''))
            if NOT_HOME.search(h['title']) or HOME_SEEK_BODY.search(h['title'] + ' ' + h.get('excerpt', '')[:160]) or not place_job(h):
                continue
            homes.append(h)
        homes.sort(key=lambda h: (h.get('posted') or '', h.get('lastmod') or ''), reverse=True)
        n0 = len(homes)
        homes = collapse_reposts(homes, None)
        log(f'homes: {n0 - len(homes)} re-posted copies folded into their newest post')
        save_json(HOMES, {'generatedAt': iso(NOW), 'sources': meta, 'homes': homes})
        rooms = {}
        for h in homes:
            rooms[h['room']] = rooms.get(h['room'], 0) + 1
        log(f'homes: wrote {len(homes)}', json.dumps(rooms))
        hb_save_seen('housing', {h['url'] for h in homes if h.get('src') == 'hojubada'})

    save_json(GEO, GEOCACHE, pretty=True)
    return 0


if __name__ == '__main__':
    sys.exit(main())
