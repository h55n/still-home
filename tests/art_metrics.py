"""Run after node tests/forecourt.mjs. Requires Pillow and NumPy."""
import json
import re
from pathlib import Path
import numpy as np
from PIL import Image

folder = Path('screenshots/v5')
audit = json.loads((folder / 'audit.json').read_text())
bench = audit['bench']
colors = re.findall(r'0x([a-f0-9]{6})', Path('src/render/finish.js').read_text().split('const r=randomStream')[0])
swatches = np.array([list(bytes.fromhex(c)) for c in colors])

def frame(name):
    with Image.open(folder / (name + '.png')) as im:
        assert im.size == (1920, 1080)
        return np.asarray(im.convert('RGB'), dtype=np.float32)

def contrast(image):
    y = image @ np.array([.2126, .7152, .0722], dtype=np.float32)
    edge = np.diff(y, axis=1)
    def rms(a):
        return np.sqrt(np.mean(a*a))
    return [rms(edge[378:702]), rms(edge[:216]), rms(edge[-216:])]

night = frame('yaw-45')
wall = np.s_[392:407,620:635]
delta = np.abs(night[wall] - frame('bloom-off')[wall]).max()
report = ['# Vale Oil at 1920 × 1080', '',
          f"Night with tilt and bloom enabled averaged {bench['fps']:.2f} FPS across 60 frames. The 95th percentile was {bench['p95']:.1f} ms. {bench['gpu']}.",
          '', f"Projected drift over 20 seconds was {bench['drift']:.2f} pixels. The maximum bloom difference on the west wall at (620, 392) over 15 × 15 pixels was {delta:.0f}/255.",
          '', 'Edge contrast uses RMS horizontal differences in sRGB luminance over the middle 30% and each outer 20% of the same shot, grain included.', '',
          '| Tilt | Centre | Top | Bottom | Centre / top | Centre / bottom |', '|---|---:|---:|---:|---:|---:|']
for label, image in [('Off',frame('tilt-off')), ('On',night)]:
    c,t,b = contrast(image)
    report.append(f'| {label} | {c:.2f} | {t:.2f} | {b:.2f} | {c/t:.2f}× | {c/b:.2f}× |')
report += ['', '## Palette', '', 'Authored swatches in sRGB', '', ' '.join('#'+c for c in colors),
           '', 'Each sample is the per-channel median of an 11 × 11 pixel square in yaw-45.png. Δ is Euclidean distance in 8-bit sRGB to the nearest swatch. Light, texture, reflections and grading change the final pixels.', '',
           'The last two columns also allow a swatch to darken by a single multiplier between zero and one. Channel rounding and medians across different materials can introduce small residuals.', '',
           '| Surface | Centre in pixels | Median | Nearest | Δ RGB | Shaded swatch | Δ shaded |', '|---|---|---|---|---:|---|---:|']
for name,x,y in [('Sky shadow',70,50),('Wall cap',686,301),('Wall',627,399),
                 ('Floor',929,405),('Counter',766,457),('Fridge',1014,310),
                 ('Canopy deck',1270,549),('Fascia',1200,704),('Pump',1182,751),
                 ('Fluorescent pool',1311,789),('Asphalt',353,718),('Road stripe',350,632),
                 ('Grass',1674,810),('Puddle',1450,677),('Rail bed',1318,150)]:
    rgb = np.median(night[y-5:y+6,x-5:x+6],axis=(0,1)).astype(int)
    dist = np.linalg.norm(swatches-rgb,axis=1)
    levels = np.clip((swatches @ rgb) / (swatches**2).sum(axis=1),0,1)
    residuals = np.linalg.norm(swatches * levels[:,None] - rgb, axis=1)
    k = residuals.argmin()
    report.append(f'| {name} | {x}, {y} | #{bytes(rgb.tolist()).hex()} | #{colors[dist.argmin()]} | {dist.min():.1f} | #{colors[k]} × {levels[k]:.3f} | {residuals[k]:.2f} |')
(folder / 'measurements.md').write_text('\n'.join(report)+'\n',encoding='utf8')
print('\n'.join(report[:12]).encode('ascii','replace').decode())
