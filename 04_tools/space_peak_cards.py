#!/usr/bin/env python3
"""space_peak_cards.py: one small picture for each card on the project board.

A draft card on the board draws no Mermaid, so the Quality metric
projects.cards_at_a_glance counts only an image on it (Git Crafter
collectors/github/github-text.mjs, hasPicture). This script turns
docs/cards/cards.json into one SVG per card in docs/cards/generated/. Each
card's body links its picture from raw.githubusercontent.com, which serves
SVG as image/svg+xml. Size metrics skip a generated/ folder, and --check in
CI keeps each file equal to this script's output.

A picture is a flow: two to four [tag, text] steps, drawn as boxes joined by
arrows, the last one filled as the goal. A newline in a step's text starts a
new line in its box.

Colours come from site/src/styles/tokens.css by name, so the pictures follow
the brand: navy text, Columbine lines, Bluebird fills.

Deterministic, no network, standard library only.

Usage:
  python3 04_tools/space_peak_cards.py              write every picture
  python3 04_tools/space_peak_cards.py --check      exit 1 if a picture is stale, missing or stray
  python3 04_tools/space_peak_cards.py --self-test
"""
import json
import re
import sys
import textwrap
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CARDS = ROOT / "docs/cards/cards.json"
TOKENS = ROOT / "site/src/styles/tokens.css"
OUT = ROOT / "docs/cards/generated"
COLOURS = {"text": "cs-navy", "line": "cs-columbine-ink", "fill": "cs-bluebird-mist", "goal": "cs-bluebird-glow"}
W, M, GAP, TOP = 640, 12, 30, 34
FONT = "Atkinson Hyperlegible, system-ui, sans-serif"
CHAR_PX = 7.6  # a rough 14 px character, for wrapping


def palette(css):
    """The first six-digit hex tokens.css gives each colour role, as site/src/lib/tokens.ts reads it."""
    hexes = {}
    for name, hex_ in re.findall(r"--([\w-]+):\s*(#[0-9a-fA-F]{6});", css):
        hexes.setdefault(name, hex_)
    missing = [t for t in COLOURS.values() if t not in hexes]
    if missing:
        raise ValueError(f"tokens.css has no six-digit hex for {missing}")
    return {role: hexes[token] for role, token in COLOURS.items()}


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def text(x, y, s, c, size=14, weight="normal"):
    return (f'<text x="{x:g}" y="{y:g}" font-size="{size}" font-weight="{weight}" '
            f'text-anchor="middle" fill="{c["text"]}">{esc(s)}</text>')


def flow(card, c):
    """One card's SVG: its steps as boxes left to right, joined by arrows."""
    steps = card.get("steps") or []
    if not 2 <= len(steps) <= 4 or any(len(s) != 2 or not all(isinstance(x, str) for x in s) for s in steps):
        raise ValueError(f"{card['slug']}: a flow has 2 to 4 [tag, text] steps")
    bw = (W - 2 * M - (len(steps) - 1) * GAP) / len(steps)
    width = max(8, int((bw - 16) / CHAR_PX))
    wrapped = [[w for line in t.split("\n") for w in textwrap.wrap(line, width)] for _, t in steps]
    bh = max(len(w) for w in wrapped) * 18 + 22
    mid = TOP + bh / 2
    body = []
    for i, ((tag, _), ws) in enumerate(zip(steps, wrapped)):
        x = M + i * (bw + GAP)
        fill = c["goal"] if i == len(steps) - 1 else c["fill"]
        body.append(text(x + bw / 2, 24, tag, c, 12, "bold"))
        body.append(f'<rect x="{x:g}" y="{TOP}" width="{bw:g}" height="{bh}" rx="6" fill="{fill}" '
                    f'stroke="{c["line"]}" stroke-width="2"/>')
        y0 = mid - (len(ws) - 1) * 9 + 5
        body += [text(x + bw / 2, y0 + j * 18, w, c) for j, w in enumerate(ws)]
        if i:
            body.append(f'<line x1="{x - GAP + 3:g}" y1="{mid:g}" x2="{x - 3:g}" y2="{mid:g}" '
                        f'stroke="{c["line"]}" stroke-width="2" marker-end="url(#a)"/>')
    height = TOP + bh + M
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{height}" '
            f'viewBox="0 0 {W} {height}" font-family="{FONT}" role="img">\n'
            f'<title>{esc(card["alt"])}</title>\n<rect width="{W}" height="{height}" fill="#FFFFFF"/>\n'
            f'<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" '
            f'orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="{c["line"]}"/></marker></defs>\n'
            + "\n".join(body) + "\n</svg>\n")


def render(cards, c):
    """Each card's file name and SVG text."""
    out = {}
    for card in cards:
        slug = card.get("slug", "")
        if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", slug):
            raise ValueError(f"slug {slug!r} is not kebab-case")
        if f"{slug}.svg" in out:
            raise ValueError(f"slug {slug!r} is used twice")
        if not card.get("alt"):
            raise ValueError(f"{slug}: no alt text")
        out[f"{slug}.svg"] = flow(card, c)
    return out


def self_test():
    c = palette("--cs-navy: #001970; --cs-columbine-ink: #6D47B8; --cs-bluebird-mist: #EBF5FE; "
                "--cs-bluebird-glow: #71BFFF; --cs-navy: #000000;")
    assert c["text"] == "#001970", "the first definition wins, as in tokens.ts"
    card = {"slug": "a-b", "alt": "A & B", "steps": [["Now", "x < y"], ["Do", "a long step " * 6 + "\nnew line"]]}
    out = render([card], c)
    s = out["a-b.svg"]
    ET.fromstring(s)  # well-formed, escapes included; our own output, never outside input
    assert out == render([card], c), "not deterministic"
    assert "x &lt; y" in s and "<title>A &amp; B</title>" in s and ">new line<" in s
    assert s.count("<rect") == 3 and s.count('marker-end="url(#a)"') == 1
    bad = [({**card, "steps": card["steps"][:1]}, "2 to 4"), ({**card, "steps": [["a"], ["b", "c"]]}, "2 to 4"), ({**card, "steps": [["a", 1], ["b", "c"]]}, "2 to 4"),
           ({**card, "slug": "A_B"}, "kebab"), ({**card, "alt": ""}, "alt")]
    for cards, why in [([b], w) for b, w in bad] + [([card, card], "twice")]:
        try:
            render(cards, c)
        except ValueError as e:
            assert why in str(e), e
        else:
            raise AssertionError(f"accepted a card with no {why!r} error")
    try:
        palette("--cs-navy: #001970;")
    except ValueError:
        pass
    else:
        raise AssertionError("palette accepted missing colours")
    print("space_peak_cards self-test: pass")


def main(argv):
    if "--self-test" in argv:
        return self_test()
    cards = json.loads(CARDS.read_text(encoding="utf-8"))["cards"]
    out = render(cards, palette(TOKENS.read_text(encoding="utf-8")))
    on_disk = {p.name for p in OUT.glob("*.svg")}
    if "--check" in argv:
        bad = sorted(n for n, s in out.items() if not (OUT / n).exists() or (OUT / n).read_text(encoding="utf-8") != s)
        bad += sorted(f"{n} (no card)" for n in on_disk - out.keys())
        for n in bad:
            print(f"docs/cards/generated/{n}: stale; run python3 04_tools/space_peak_cards.py")
        return 1 if bad else 0
    OUT.mkdir(exist_ok=True)
    for n in on_disk - out.keys():
        (OUT / n).unlink()
    for n, s in out.items():
        (OUT / n).write_text(s, encoding="utf-8")
    print(f"wrote {len(out)} picture(s) to docs/cards/generated/")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
