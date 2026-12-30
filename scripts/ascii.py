#!/usr/bin/env python3
"""Inspect a JPEG: print an ASCII-art thumbnail (dark->space, light->#) plus stats."""
import sys
import numpy as np
from PIL import Image

RAMP = " .:-=+*#%@"

def to_ascii(path, cols=88, rows=40):
    im = Image.open(path).convert('L')
    w, h = im.size
    # treat image as portrait; scale to (rows*2?) — use PIL thumbnail approach
    a = np.asarray(im, dtype=np.float32)
    h_im, w_im = a.shape
    # crop center square region for readability? no — resize to cols x rows
    from PIL import Image as I
    r = I.fromarray(a.astype(np.uint8)).resize((cols, rows), I.Resampling.BOX)
    b = np.asarray(r, dtype=np.float32)
    # darkness -> ascii (lower brightness = less symbol)
    inv = (255 - b) / 255.0
    chars = [RAMP[min(len(RAMP)-1, int(v * len(RAMP)))] for v in inv.ravel()]
    lines = []
    for y in range(rows):
        lines.append(''.join(chars[y*cols:(y+1)*cols]))
    print('\n'.join(lines))
    print(f'[mean gray={b.mean():.1f}  min={b.min():.0f}  max={b.max():.0f}  nonblack%={(b>10).mean()*100:.1f}]')

if __name__ == '__main__':
    to_ascii(sys.argv[1], cols=int(sys.argv[2]) if len(sys.argv) > 2 else 88,
             rows=int(sys.argv[3]) if len(sys.argv) > 3 else 40)
