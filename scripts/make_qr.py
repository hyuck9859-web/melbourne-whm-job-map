"""Make icons/qr-app.svg: a QR code that opens the app's install sheet on a phone.

Run once when the address changes. Needs the qrcode package (pip install qrcode); the page itself only uses the SVG.
"""
import pathlib
import qrcode

URL = 'https://hyuck9859-web.github.io/melbourne-whm-job-map/?install=1'
q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=2)
q.add_data(URL)
q.make(fit=True)
m = q.get_matrix()
n = len(m)
path = ''.join(f'M{x} {y}h1v1h-1z' for y, row in enumerate(m) for x, v in enumerate(row) if v)
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" shape-rendering="crispEdges">'
       f'<rect width="{n}" height="{n}" fill="#fff"/><path d="{path}" fill="#111"/></svg>\n')
pathlib.Path(__file__).resolve().parent.parent.joinpath('icons', 'qr-app.svg').write_text(svg, encoding='utf-8')
print('wrote icons/qr-app.svg', n, 'modules')
