"""Draws Ploidkit's logo, "Kit": an open box seen in isometric view, with a
green cell rising out of it. It belongs to the family of Sysploid's Celda:
the same grid, the same three tones per cube, the same green.

    python3 brand/logo.py path/to/Archivo-700-wdth125.ttf

Writes brand/*.svg, public/favicon.svg and src/logo.ts (the drawing the
site's header uses, coloured from CSS). Needs fontTools (and brotli to read a
.woff2). See brand/README.md.
"""
import math
import os
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C30 = math.cos(math.radians(30))

# Faces: top light, left middle, right dark, as Sysploid's.
TONES = {
    'dark': {
        'rim': '#EEF2F7', 'left': '#C9DAF0', 'right': '#8FB2E2',
        'cell': ('#8FF5CB', '#35E39B', '#17A870'),
        'floor': '#1A2130', 'wall_a': '#3A4352', 'wall_b': '#2B3647',
        'name': '#EEF2F7',
    },
    'light': {
        'rim': '#33507F', 'left': '#1C2E4D', 'right': '#0A0D12',
        'cell': ('#35C98B', '#00A665', '#007747'),
        'floor': '#D9E1EC', 'wall_a': '#AEBBCD', 'wall_b': '#C3CEDD',
        'name': '#0A0D12',
    },
}
# The class of each piece in src/logo.ts; global.css colours them.
CLASSES = {'rim': 'rim', 'left': 'sl', 'right': 'sr', 'floor': 'fl', 'wall_a': 'wa', 'wall_b': 'wb', 'name': 'nm'}
CELL_CLASSES = ('ct', 'cl', 'cr')

E, WALL, CELL = 7, 1.4, (2.0, 2.0, 5.6, 3.4)  # box edge, wall, cell (x, y, z, edge), in modules
SMALL = (1.2, (1.6, 1.6, 4.6, 3.8))  # 16-pixel drawing: thinner wall, bigger cell


def proj(p, a):
    x, y, z = p
    return ((x - y) * C30 * a, ((x + y) * 0.5 - z) * a)


def corners(x, y, z, s):
    return [(x + i * s, y + j * s, z + k * s) for i in (0, 1) for j in (0, 1) for k in (0, 1)]


def bounds(points, a):
    pts = [proj(p, a) for p in points]
    return min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts)


class Painter:
    """Polygons filled with a colour (a file) or a class (the inline logo)."""

    def __init__(self, a, ox, oy, scheme=None):
        self.a, self.ox, self.oy, self.scheme = a, ox, oy, scheme

    def fill(self, piece, i=None):
        if self.scheme is None:
            return f'class="{CELL_CLASSES[i] if piece == "cell" else CLASSES[piece]}"'
        tone = TONES[self.scheme][piece]
        return f'fill="{tone[i] if piece == "cell" else tone}"'

    def poly(self, points, piece, i=None):
        pts = ' '.join(f'{self.ox + px:.2f},{self.oy + py:.2f}' for px, py in (proj(p, self.a) for p in points))
        return f'<polygon points="{pts}" {self.fill(piece, i)}/>'


def kit(p, wall=WALL, cell=CELL):
    W = wall
    cx, cy, cz, cs = cell
    out = [
        # inside: the floor and the two back walls
        p.poly([(W, W, W), (E - W, W, W), (E - W, E - W, W), (W, E - W, W)], 'floor'),
        p.poly([(W, W, W), (W, E - W, W), (W, E - W, E), (W, W, E)], 'wall_a'),
        p.poly([(W, W, W), (E - W, W, W), (E - W, W, E), (W, W, E)], 'wall_b'),
        # the cell: top, left, right
        p.poly([(cx, cy, cz + cs), (cx + cs, cy, cz + cs), (cx + cs, cy + cs, cz + cs), (cx, cy + cs, cz + cs)], 'cell', 0),
        p.poly([(cx, cy + cs, cz), (cx + cs, cy + cs, cz), (cx + cs, cy + cs, cz + cs), (cx, cy + cs, cz + cs)], 'cell', 1),
        p.poly([(cx + cs, cy, cz), (cx + cs, cy + cs, cz), (cx + cs, cy + cs, cz + cs), (cx + cs, cy, cz + cs)], 'cell', 2),
        # the rim, in front of the cell
        p.poly([(0, 0, E), (E, 0, E), (E, W, E), (W, W, E), (W, E, E), (0, E, E)], 'rim'),
        p.poly([(E, 0, E), (E, E, E), (E - W, E, E), (E - W, W, E), (E, 0, E)], 'rim'),
        p.poly([(0, E, E), (E, E, E), (E - W, E - W, E), (W, E - W, E), (W, E, E)], 'rim'),
        # the outside walls
        p.poly([(0, E, 0), (E, E, 0), (E, E, E), (0, E, E)], 'left'),
        p.poly([(E, 0, 0), (E, E, 0), (E, E, E), (E, 0, E)], 'right'),
    ]
    return ''.join(out)


def symbol(scheme, a=4.0, pad=2.0):
    """The symbol alone: (markup, width, height)."""
    x0, y0, x1, y1 = bounds(corners(0, 0, 0, E) + corners(*CELL), a)
    return kit(Painter(a, -x0 + pad, -y0 + pad, scheme)), x1 - x0 + 2 * pad, y1 - y0 + 2 * pad


def wordmark(font, text, cap):
    """The outline of text with capitals cap tall, spaced 0.06 cap apart: (d, width)."""
    gs, cmap = font.getGlyphSet(), font.getBestCmap()
    scale = cap / (font['OS/2'].sCapHeight or 700)
    pen, x = SVGPathPen(gs, ntos=lambda n: f'{n:.2f}'.rstrip('0').rstrip('.')), 0.0
    for ch in text:
        g = gs[cmap[ord(ch)]]
        g.draw(TransformPen(pen, (scale, 0, 0, -scale, x, cap)))
        x += g.width * scale + 0.06 * cap
    return pen.getCommands(), x - 0.06 * cap


def lockup(font, scheme):
    """Symbol and name side by side: (markup, width, height)."""
    body, sw, sh = symbol(scheme)
    cap = sh * 0.44
    d, ww = wordmark(font, 'PLOIDKIT', cap)
    gap = sh * 0.32
    fill = f'fill="{TONES[scheme]["name"]}"' if scheme else f'class="{CLASSES["name"]}"'
    name = f'<path transform="translate({sw + gap:.2f},{(sh - cap) / 2:.2f})" d="{d}" {fill}/>'
    return body + name, sw + gap + ww + 4, sh


def svg(body, w, h, label='Ploidkit'):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.2f} {h:.2f}" role="img" aria-label="{label}">{body}</svg>\n'


def tile(pad, wall, cell, size=16):
    """The symbol on Sysploid's dark rounded tile, for icons."""
    x0, y0, x1, y1 = bounds(corners(0, 0, 0, E) + corners(*cell), 1.0)
    a = (size - 2 * pad) / (y1 - y0)
    ox = -x0 * a + (size - (x1 - x0) * a) / 2
    body = f'<rect width="{size}" height="{size}" rx="{size * 0.229:.3f}" fill="#07090E"/>' + kit(Painter(a, ox, -y0 * a + pad, 'dark'), wall, cell)
    return svg(body, size, size)


def write(path, text):
    with open(os.path.join(ROOT, path), 'w') as f:
        f.write(text)
    print('wrote', path)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    font = TTFont(sys.argv[1])
    for scheme in ('dark', 'light'):
        write(f'brand/ploidkit-logo-{scheme}.svg', svg(*lockup(font, scheme)))
        write(f'brand/ploidkit-symbol-{scheme}.svg', svg(*symbol(scheme)))
    write('brand/ploidkit-icon.svg', tile(1.4, WALL, CELL))
    write('public/favicon.svg', tile(1.0, *SMALL))
    body, w, h = lockup(font, None)
    sym, sw, _ = symbol(None)
    write('src/logo.ts', '// Written by brand/logo.py: do not edit. The pieces carry classes that\n'
          '// global.css colours for light and dark.\n'
          f'export const LOGO = {{ width: {w:.2f}, height: {h:.2f}, symbolWidth: {sw:.2f} }};\n'
          f'export const LOGO_BODY = `{body}`;\n')


if __name__ == '__main__':
    main()
