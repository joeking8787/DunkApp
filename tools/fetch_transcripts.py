"""Pull the YouTube transcript of every demo video in data.js into one file for review.

Setup (once):   python -m pip install youtube-transcript-api
Run:            python tools/fetch_transcripts.py
Output:         tools/transcripts.md  (one section per demo id: title, channel, length, transcript;
                lines inside the app's start/end window are marked with ">")

Notes
- Uses YouTube's public caption tracks (unofficial library). The official YouTube Data API only lets a
  channel owner download captions, so it can't read other people's videos.
- Many Shorts have no speech (music + on-screen text): those come back as "no transcript".
- A transcript says what the coach says, not what the body does. Check the movement by watching.
"""
import json
import pathlib
import re
import sys
import time
import urllib.request

from youtube_transcript_api import YouTubeTranscriptApi

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(__file__).resolve().parent / "transcripts.md"

# DEMO_MAP entries: "<id>": { u: "https://youtu.be/<11 chars>", [s: N, e: N, ...]
src = (ROOT / "data.js").read_text(encoding="utf-8")
block = src[src.index("const DEMO_MAP = {") : src.index("const DEMO_MATCH = [")]
ENTRY = re.compile(r'"([^"]+)":\s*\{\s*u:\s*"[^"]*?([A-Za-z0-9_-]{11})"(?:,\s*s:\s*(\d+),\s*e:\s*(\d+))?')
demos = [(m.group(1), m.group(2), int(m.group(3) or 0), int(m.group(4) or 0)) for m in ENTRY.finditer(block)]


def oembed(vid):
    url = "https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=" + vid
    try:
        with urllib.request.urlopen(url, timeout=20) as r:
            d = json.load(r)
        return d.get("title", ""), d.get("author_name", "")
    except Exception as e:  # removed or private videos fail here
        return f"(no oEmbed: {e})", ""


def mmss(t):
    return f"{int(t) // 60}:{int(t) % 60:02d}"


api = YouTubeTranscriptApi()
cache = {}
lines = ["# Demo video transcripts", "", f"{len(demos)} demo ids from data.js.", ""]
for demo_id, vid, s, e in demos:
    title, channel = oembed(vid)
    lines += [f"## {demo_id}", f"https://youtu.be/{vid} · {title} · {channel}"]
    if s or e:
        lines.append(f"App plays {mmss(s)}–{mmss(e) if e else 'end'}")
    if vid not in cache:
        try:
            cache[vid] = list(api.fetch(vid, languages=["en", "en-US", "en-GB"]))
        except Exception as err:
            cache[vid] = type(err).__name__
        time.sleep(1)  # be gentle: YouTube rate-limits bursts
    t = cache[vid]
    if isinstance(t, str):
        lines.append(f"_No transcript ({t})._")
    else:
        lines.append("")
        for snip in t:
            inside = (not s or snip.start >= s) and (not e or snip.start <= e)
            lines.append(f"{'>' if inside else ' '} [{mmss(snip.start)}] {snip.text}")
    lines.append("")
    print(demo_id, "ok" if not isinstance(t, str) else t, file=sys.stderr)

OUT.write_text("\n".join(lines), encoding="utf-8")
print("Wrote", OUT)
