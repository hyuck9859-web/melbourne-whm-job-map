"""Build index.html from src/: head, styles, body markup and the scripts in src/js (in file-name order).

    python scripts/build.py                 # index.html for GitHub Pages, with a Content-Security-Policy
    python scripts/build.py --no-csp OUT    # same page without the policy (for hosts that inject their own scripts)

No dependencies. The page is one file so it works on GitHub Pages and offline as a saved file;
the data stays in data/*.json and is fetched at run time.
"""
import base64, hashlib, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
S = ROOT / 'src'

# Only the page's own inline script (by hash) and pdf.js for reading PDF resumes may run. Supabase is the optional
# login/sync backend; Google serves the map frames and fonts.
CSP = ("default-src 'self'; script-src 'self' '{h}' https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/; "
       "worker-src 'self' blob: https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/; "
       "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; "
       "img-src 'self' data: blob: https:; frame-src https://www.google.com https://maps.google.com; "
       "connect-src 'self' https://hyuck9859-web.github.io https://cdn.jsdelivr.net https://*.supabase.co; "
       "manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'")


def rd(p):
    return p.read_text(encoding='utf-8').rstrip('\n')


args = sys.argv[1:]
csp = '--no-csp' not in args
out_path = pathlib.Path(next((a for a in args if not a.startswith('--')), ROOT / 'index.html'))

js = '\n' + '\n'.join(rd(p) for p in sorted((S / 'js').glob('*.js'))) + '\n'
head = rd(S / 'head.html')
if csp:
    h = 'sha256-' + base64.b64encode(hashlib.sha256(js.encode('utf-8')).digest()).decode()
    head = head.replace('<meta charset="utf-8">',
                        '<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="' + CSP.format(h=h) + '">'
                        '\n<meta name="referrer" content="strict-origin-when-cross-origin">', 1)   # head.html ends inside <style>
out = '\n'.join([head, rd(S / 'style.css'), '</style>\n</head>\n<body>', rd(S / 'body.html'),
                 '\n<script>' + js + '</script>\n</body>\n</html>\n'])
out_path.write_text(out, encoding='utf-8', newline='\n')
print(out_path.name, len(out.encode()), 'bytes', out.count('\n'), 'lines', '(CSP)' if csp else '(no CSP)')
