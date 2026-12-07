#!/usr/bin/env python3
"""space_peak_cards.py: one small picture for each open card on the project board.

A draft card on the board draws no Mermaid, so the Quality metric
projects.cards_at_a_glance counts only an image on it (Git Crafter
collectors/github/github-text.mjs, hasPicture). This script turns
docs/cards/cards.json into one SVG per card in docs/cards/generated/. A
card's body links its picture from raw.githubusercontent.com, which serves
SVG as image/svg+xml. Size metrics skip a generated/ folder, and --check in
CI keeps each file equal to this script's output.

Two kinds of picture:
  flow       steps: two to four [tag, text] boxes joined by arrows; the last is the goal
  timeline   points: [date, text] on one axis; points on one date share a label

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
W, M, GAP = 640, 12, 30
FONT = "Atkinson Hyperlegible, system-ui, sans-serif"
CHAR_PX = 7.6  # a rough 14 px character, for wrapping


def palette(css):
    """The six-digit hex tokens.css gives each colour role. Raises when one is missing."""
    hexes = dict(re.findall(r"--([\w-]+):\s*(#[0-9a-fA-F]{6});", css))
    missing = [t for t in COLOURS.values() if t not in hexes]
    if missing:
        raise ValueError(f"tokens.css has no six-digit hex for {missing}")
    return {role: hexes[token] for role, token in COLOURS.items()}


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def text(x, y, s, c, size=14, weight="normal", anchor="middle"):
    return (f'<text x="{x:g}" y="{y:g}" font-size="{size}" font-weight="{weight}" '
            f'text-anchor="{anchor}" fill="{c["text"]}">{esc(s)}</text>')


def svg(height, body, title, c):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{height}" '
            f'viewBox="0 0 {W} {height}" font-family="{FONT}" role="img">\n'
            f'<title>{esc(title)}</title>\n<rect width="{W}" height="{height}" fill="#FFFFFF"/>\n'
            f'<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" '
            f'orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="{c["line"]}"/></marker></defs>\n'
            + "\n".join(body) + "\n</svg>\n")


def flow(card, c):
    steps = card["steps"]
    if not 2 <= len(steps) <= 4:
        raise ValueError(f"{card['slug']}: a flow has 2 to 4 steps, not {len(steps)}")
    bw = (W - 2 * M - (len(steps) - 1) * GAP) / len(steps)
    wrapped = [textwrap.wrap(t, max(8, int((bw - 16) / CHAR_PX))) for _, t in steps]
    lines = max(len(w) for w in wrapped)
    top, bh = 34, lines * 18 + 22
    body = []
    for i, ((tag, _), ws) in enumerate(zip(steps, wrapped)):
        x = M + i * (bw + GAP)
        fill = c["goal"] if i == len(steps) - 1 else c["fill"]
        body.append(text(x + bw / 2, 24, tag, c, 12, "bold"))
        body.append(f'<rect x="{x:g}" y="{top}" width="{bw:g}" height="{bh}" rx="6" fill="{fill}" '
                    f'stroke="{c["line"]}" stroke-width="2"/>')
        y0 = top + bh / 2 - (len(ws) - 1) * 9 + 5
        body += [text(x + bw / 2, y0 + j * 18, w, c) for j, w in enumerate(ws)]
        if i:
            body.append(f'<line x1="{x - GAP + 3:g}" y1="{top + bh / 2:g}" x2="{x - 3:g}" y2="{top + bh / 2:g}" '
                        f'stroke="{c["line"]}" stroke-width="2" marker-end="url(#a)"/>')
    return svg(top + bh + M, body, card["alt"], c)


def year(date):
    """2031-01-31 as 2031.0, to place it on the axis."""
    y, m = (int(p) for p in date.split("-")[:2])
    return y + (m - 1) / 12


def timeline(card, c):
    groups = {}
    for date, t in card["points"]:
        groups.setdefault(date, []).append(t)
    dates = sorted(groups)
    lo, hi = int(year(dates[0])), int(year(dates[-1])) + 1
    x0, x1, axis = 70, W - 70, 96
    at = lambda d: x0 + (year(d) - lo) / (hi - lo) * (x1 - x0)
    body = [f'<line x1="{x0}" y1="{axis}" x2="{x1}" y2="{axis}" stroke="{c["line"]}" stroke-width="2"/>']
    for i, d in enumerate(dates):
        x, up = at(d), i % 2 == 0
        anchor = "start" if x < 150 else "end" if x > W - 150 else "middle"
        tx = x - 6 if anchor == "start" else x + 6 if anchor == "end" else x
        rows = [d] + groups[d]
        ys = [axis - 16 - (len(rows) - 1 - j) * 17 for j in range(len(rows))] if up \
            else [axis + 40 + j * 17 for j in range(len(rows))]
        body.append(f'<circle cx="{x:g}" cy="{axis}" r="6" fill="{c["goal"]}" stroke="{c["line"]}" stroke-width="2"/>')
        body += [text(tx, y, r, c, 13, "bold" if j == 0 else "normal", anchor) for j, (y, r) in enumerate(zip(ys, rows))]
    return svg(axis + 40 + 17 * max(len(g) for g in groups.values()) + M, body, card["alt"], c)


KINDS = {"flow": flow, "timeline": timeline}


def render(cards, c):
    """Each card's file name and SVG text."""
    out = {}
    for card in cards:
        if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", card["slug"]):
            raise ValueError(f"slug {card['slug']!r} is not kebab-case")
        out[f"{card['slug']}.svg"] = KINDS[card["kind"]](card, c)
    return out


def self_test():
    c = palette("--cs-navy: #001970; --cs-columbine-ink: #6D47B8; --cs-bluebird-mist: #EBF5FE; --cs-bluebird-glow: #71BFFF;")
    cards = [
        {"slug": "a-b", "kind": "flow", "alt": "A & B", "steps": [["Now", "x < y"], ["Do", "a long step " * 6]]},
        {"slug": "t", "kind": "timeline", "alt": "T",
         "points": [["2031-01-31", "one"], ["2035-12-31", "two"], ["2035-12-31", "three"]]},
    ]
    out = render(cards, c)
    for s in out.values():
        ET.fromstring(s)  # well-formed, escapes included
    assert out == render(cards, c), "not deterministic"
    assert "x &lt; y" in out["a-b.svg"] and "<title>A &amp; B</title>" in out["a-b.svg"]
    assert out["a-b.svg"].count("<rect") == 3 and out["a-b.svg"].count('marker-end="url(#a)"') == 1
    assert out["t.svg"].count("<circle") == 2 and ">three<" in out["t.svg"]
    for bad, why in [({**cards[0], "steps": cards[0]["steps"][:1]}, "2 to 4"), ({**cards[0], "slug": "A_B"}, "kebab")]:
        try:
            render([bad], c)
        except ValueError as e:
            assert why in str(e), e
        else:
            raise AssertionError(f"accepted {bad['slug']}")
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
    out = render(json.loads(CARDS.read_text())["cards"], palette(TOKENS.read_text()))
    on_disk = {p.name for p in OUT.glob("*.svg")}
    if "--check" in argv:
        bad = sorted(n for n, s in out.items() if not (OUT / n).exists() or (OUT / n).read_text() != s)
        bad += sorted(f"{n} (no card)" for n in on_disk - out.keys())
        for n in bad:
            print(f"docs/cards/generated/{n}: stale; run python3 04_tools/space_peak_cards.py")
        return 1 if bad else 0
    OUT.mkdir(exist_ok=True)
    for n in on_disk - out.keys():
        (OUT / n).unlink()
    for n, s in out.items():
        (OUT / n).write_text(s)
    print(f"wrote {len(out)} picture(s) to docs/cards/generated/")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
