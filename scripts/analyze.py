#!/usr/bin/env python3
"""Structural analysis of a JPEG: mean/std, FFT energy by frequency band, quadrant means."""
import sys
import numpy as np
from PIL import Image

def analyze(path):
    im = Image.open(path).convert('L')
    a = np.asarray(im, dtype=np.float32)
    h, w = a.shape
    # downscale to a fraction to speed FFT
    b = np.asarray(im.resize((w//4, h//4), Image.Resampling.BOX), dtype=np.float32)
    fft = np.fft.rfft2(b - b.mean())
    amp = np.abs(fft)
    total = amp.sum()
    # bands by radius in frequency space
    yy, xx = np.mgrid[0:b.shape[0], 0:b.shape[1]]
    # approximate band edges
    band_high = amp[amp > np.percentile(amp, 50)]  # crude
    hh = np.histogram(amp.flatten(), bins=8)
    # simple: fraction of energy in the highest quarter of |amp| bins
    vals = np.sort(amp.flatten())
    high_frac = vals[-vals.size//5:].sum() / (total + 1e-9)
    print(f"{path}")
    print(f"  size={w}x{h} mean={a.mean():.1f} std={a.std():.1f} min={a.min():.0f} max={a.max():.0f}")
    print(f"  nonblack%={(a>10).mean()*100:.1f}  energyHighFreq(top20%|FFT|)={high_frac*100:.0f}%")
    # quadrant means
    q = [a[0:h//2,0:w//2].mean(), a[0:h//2,w//2:].mean(), a[h//2:,0:w//2].mean(), a[h//2:,w//2:].mean()]
    print(f"  quadrant means TL/TR/BL/BR = {[round(v,1) for v in q]}")

if __name__ == '__main__':
    for p in sys.argv[1:]:
        analyze(p)
