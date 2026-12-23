#!/usr/bin/env python3
"""Builds the first-open hero images (spec 16 §7) from the figures in img/sheet_4.jpeg.
Usage: python3 tools/hero-art.py   (needs Pillow and numpy; run again only when the art changes)"""
import math
import os
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "img")
W, H = 1200, 860
EDGE = 62  # brighter than the soft glow round the figures, darker than their gold outline
INK, GOLD, GOLD_HI = (5, 5, 5), (201, 162, 74), (230, 195, 106)


def figure(box, scale, holes=(), closed=None, dark=None):
    """Cut a line figure off its black ground: everything the ground can't flow into stays solid.
    holes: points inside closed outlines that are see-through (net, backboard).
    closed: box whose outline is faint, cut at a lower edge. dark: box redrawn in ink so it reads against the sun.
    All in sheet pixels."""
    im = Image.open(os.path.join(IMG, "sheet_4.jpeg")).convert("RGB").crop(box)
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    lum = np.asarray(im.convert("L")).astype(float)
    at = lambda b: tuple(slice(round((b[k] - box[k]) * scale), round((b[k + 2] - box[k]) * scale)) for k in (1, 0))
    edge = np.full(lum.shape, float(EDGE))
    if closed:
        edge[at(closed)] = 22
    solid = Image.fromarray(np.where(lum > edge, 255, 0).astype("uint8"))
    pad = Image.new("L", (im.width + 2, im.height + 2), 0)
    pad.paste(solid, (1, 1))
    ImageDraw.floodfill(pad, (0, 0), 128)
    for hx, hy in holes:
        ImageDraw.floodfill(pad, (round((hx - box[0]) * scale) + 1, round((hy - box[1]) * scale) + 1), 128)
    outside = np.asarray(pad.crop((1, 1, im.width + 1, im.height + 1))) == 128
    alpha = np.where(outside, np.clip((lum - edge) / 60, 0, 1) * 255, 255).astype("uint8")
    a = Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(0.8))
    if dark:
        px = np.asarray(im).copy()
        px[at(dark)] = (20, 16, 8)
        im = Image.fromarray(px)
    im.putalpha(a)
    return im


def lerp(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


def scene(sun, r, horizon, seed):
    """Low sun over dark hills and a court. All black and gold (spec 05 §2.1)."""
    y, x = np.mgrid[0:H, 0:W].astype(float)
    d = np.hypot(x - sun[0], (y - sun[1]) * 1.1)
    up = np.clip(y / horizon, 0, 1) ** 1.8
    px = np.zeros((H, W, 3))
    for i in range(3):
        sky = INK[i] + (lerp(INK, GOLD, 0.42)[i] - INK[i]) * up
        glow = GOLD[i] * 0.62 * np.exp(-((np.maximum(d - r, 0) / 230) ** 1.1))
        px[..., i] = sky + glow
    disc = np.clip(r - d, 0, 2) / 2
    shade = np.clip((y - sun[1] + r) / (2 * r), 0, 1)
    for i in range(3):
        face = lerp((246, 218, 142), (206, 160, 68), 1)[i] * shade + (246, 218, 142)[i] * (1 - shade)
        px[..., i] = px[..., i] * (1 - disc) + face * disc
    im = Image.fromarray(np.clip(px, 0, 255).astype("uint8"))
    rnd = random.Random(seed)
    for k, (tone, base, amp) in enumerate([(0.30, -58, 46), (0.17, -26, 34), (0.07, 4, 18)]):
        ph = [rnd.uniform(0, 6.3) for _ in range(3)]
        top = [
            (q, horizon + base - amp * (math.sin(q / 210 + ph[0]) * 0.6 + math.sin(q / 90 + ph[1]) * 0.28 + math.sin(q / 37 + ph[2]) * 0.1))
            for q in range(0, W + 4, 4)
        ]
        m = Image.new("L", (W * 3, H * 3), 0)  # drawn at 3x so the ridge is smooth
        ImageDraw.Draw(m).polygon([(a * 3, b * 3) for a, b in top + [(W, H), (0, H)]], fill=255)
        im.paste(tuple(int(c) for c in lerp(INK, GOLD, tone)), (0, 0), m.resize((W, H), Image.LANCZOS))
    # Court: dark floor, sun streak, perspective lines.
    floor = horizon + 24
    fl = Image.new("RGB", (W, H), INK)
    yy = np.clip((y - floor) / (H - floor), 0, 1)
    streak = np.exp(-(((x - sun[0]) / (90 + 260 * yy)) ** 2)) * (1 - yy) ** 1.4
    base = np.stack([INK[i] + 14 * (1 - yy) + GOLD[i] * 0.5 * streak for i in range(3)], -1)
    fl = Image.fromarray(np.clip(base, 0, 255).astype("uint8"))
    im.paste(fl.crop((0, floor, W, H)), (0, floor))
    m = Image.new("L", (W * 3, H * 3), 0)
    g = ImageDraw.Draw(m)
    g.line([(0, floor * 3), (W * 3, floor * 3)], fill=120, width=6)
    for q in (-900, -330, 330, 900):
        g.line([((sun[0] + q * 0.42) * 3, floor * 3), ((sun[0] + q * 1.5) * 3, H * 3)], fill=120, width=8)
    g.ellipse([(sun[0] - 330) * 3, (floor + 60) * 3, (sun[0] + 330) * 3, (floor + 190) * 3], outline=120, width=8)
    ln = Image.new("RGBA", (W, H), GOLD + (0,))
    ln.putalpha(m.resize((W, H), Image.LANCZOS))
    return Image.alpha_composite(im.convert("RGBA"), ln)


def save(im, name):
    im.convert("RGB").save(os.path.join(IMG, name), quality=82, optimize=True, progressive=True)


def welcome():
    im = scene((640, 330), 235, 560, 4)
    f = figure((760, 352, 994, 668), 1.85, [(921, 435), (905, 430), (935, 430), (921, 412), (955, 395)], (800, 418, 850, 474), (893, 352, 994, 460))
    im.alpha_composite(f, (400, 8))
    save(im, "hero_welcome.jpg")


def setup():
    im = scene((850, 380), 120, 520, 9)
    f = figure((66, 726, 284, 990), 1.75)
    im.alpha_composite(f, (170, 190))
    save(im, "hero_setup.jpg")


welcome()
setup()
