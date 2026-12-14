# Ploidkit's logo: Kit

An open box seen in isometric view, with a green cell rising out of it: the kit that carries what a project needs. It belongs to the family of Sysploid's logo (Celda): the same isometric grid, three tones per cube (top light, left middle, right dark), the same green for the cell and the same wide name.

| File | Use |
|---|---|
| `ploidkit-logo-dark.svg`, `ploidkit-logo-light.svg` | symbol and name, on dark and on light grounds |
| `ploidkit-symbol-dark.svg`, `ploidkit-symbol-light.svg` | the symbol alone |
| `ploidkit-icon.svg` | the symbol on Sysploid's dark rounded tile: app icons, the plugin's icon (Ploidkit's `plugin/.claude-plugin/icon.svg`) |
| `../public/favicon.svg` | the tab icon: the same tile with its own drawing for 16 px (thinner wall, bigger cell) |
| `../src/logo.ts` | the header's logo, with classes instead of colours: `src/styles/global.css` colours it for light and dark |

## Construction

A cube of edge 7 modules, open at the top, walls 1.4 thick. The cell is a cube of edge 3.4 over (2, 2), its top 2 modules above the rim. A point (x, y, z) goes to the page as ((x − y) cos 30°, (x + y) / 2 − z). The name is "PLOIDKIT" in Archivo 700 at width 125, drawn as outlines, its capitals 0.44 of the symbol's height, letters 0.06 of a capital apart.

| | Rim (top) | Left | Right | Inside: floor, walls |
|---|---|---|---|---|
| Box, dark ground | `#EEF2F7` | `#C9DAF0` | `#8FB2E2` | `#1A2130`, `#3A4352`, `#2B3647` |
| Box, light ground | `#33507F` | `#1C2E4D` | `#0A0D12` | `#D9E1EC`, `#AEBBCD`, `#C3CEDD` |
| Cell, dark ground | `#8FF5CB` | `#35E39B` | `#17A870` | |
| Cell, light ground | `#35C98B` | `#00A665` | `#007747` | |

The name is `#EEF2F7` on dark grounds and `#0A0D12` on light ones; the icon's tile is `#07090E`.

## Drawing it again

`logo.py` writes every file above. It needs Python with `fontTools` (and `brotli` for a `.woff2`) and Archivo 700 at width 125 as a static font file (from Google Fonts' Archivo, instanced at `wght=700`, `wdth=125`):

```bash
python3 brand/logo.py path/to/Archivo-700-wdth125.woff2
```

Copy `ploidkit-icon.svg` to the Ploidkit repository's `plugin/.claude-plugin/icon.svg` after a change.
