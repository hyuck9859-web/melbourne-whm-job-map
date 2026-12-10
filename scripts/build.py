"""Build index.html from src/: head, styles, body markup and the scripts in src/js (in file-name order).

    python scripts/build.py

No dependencies. The page is one file so it works on GitHub Pages and offline as a saved file;
the data stays in data/*.json and is fetched at run time.
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
S = ROOT / 'src'


def rd(p):
    return p.read_text(encoding='utf-8').rstrip('\n')


js = '\n'.join(rd(p) for p in sorted((S / 'js').glob('*.js')))
out = '\n'.join([rd(S / 'head.html'), rd(S / 'style.css'), '</style>\n</head>\n<body>', rd(S / 'body.html'),
                 '\n<script>', js, '</script>\n</body>\n</html>\n'])
(ROOT / 'index.html').write_text(out, encoding='utf-8', newline='\n')
print('index.html', len(out.encode()), 'bytes', out.count('\n'), 'lines')
