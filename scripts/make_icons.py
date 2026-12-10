"""Draw the app icons (map pin on the brand black) as PNG with the standard library only.

    python scripts/make_icons.py
"""
import math, pathlib, struct, zlib

OUT = pathlib.Path(__file__).resolve().parent.parent / 'icons'
BG, FG, DOT = (27, 27, 27), (255, 255, 255), (229, 57, 53)


def png(path, size, px):
    raw = b''.join(b'\x00' + b''.join(bytes(c) for c in px[y * size:(y + 1) * size]) for y in range(size))
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    path.write_bytes(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0))
                     + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b''))


def inside(x, y, scale):
    """Shape at unit coordinates (0..1). The pin sits inside the central 60% so Android's maskable crop keeps it whole."""
    cx, cy, r = 0.5, 0.43, 0.17 * scale
    tip = cy + 0.29 * scale
    d = math.hypot(x - cx, y - cy)
    if d <= 0.065 * scale:
        return 'hole'
    if d <= r:
        return 'pin'
    # tail: the two tangent lines from the tip to the circle
    D = tip - cy
    if cy + r * r / D <= y <= tip and abs(x - cx) <= (tip - y) * r / math.sqrt(D * D - r * r):
        return 'pin'
    return None


def draw(size, scale=1.0):
    ss = 4
    px = []
    for j in range(size):
        for i in range(size):
            acc = [0, 0, 0]
            for sj in range(ss):
                for si in range(ss):
                    x, y = (i + (si + .5) / ss) / size, (j + (sj + .5) / ss) / size
                    k = inside(x, y, scale)
                    c = FG if k == 'pin' else DOT if k == 'hole' else BG
                    acc = [a + b for a, b in zip(acc, c)]
            px.append(tuple(round(a / ss / ss) for a in acc))
    return px


OUT.mkdir(exist_ok=True)
for name, size in [('icon-192.png', 192), ('icon-512.png', 512), ('apple-touch-icon.png', 180)]:
    png(OUT / name, size, draw(size))
    print(name, (OUT / name).stat().st_size, 'bytes')
