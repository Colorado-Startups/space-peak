# Space Peak Voice

*Created 2026-10-05. Derived from the Photon Mountain voice doctrine, which this project mirrors for now and will diverge from over time.*

This file is the entry point. It states the precedence, then links each part of the doctrine.

## Precedence, stated before anything else

This doctrine restates rules that live elsewhere. Where it does, the higher layer wins.

```mermaid
flowchart LR
  H["1. Bastion rules/writing-and-gates.md"] -->|wins over| J["2. 04_tools/space_peak_rules.json"]
  J -->|wins over| P["3. This file and its parts"]
```

| Layer | Role |
| --- | --- |
| 1. [Bastion `rules/writing-and-gates.md`](https://github.com/SoulCraft-Org/bastion/blob/main/rules/writing-and-gates.md) | Canonical, and wins. It is the maintainer's house writing standard |
| 2. `04_tools/space_peak_rules.json` | The machine-readable copy that the checkers read. It carries every house rule that applies here, so this repository is complete for contributors. It must agree with the house file, and loses to it |
| 3. This file and its parts | The project prose layer. If it and the JSON disagree, the JSON wins |

**The remedy, not just the precedence:** when a disagreement is found, the losing file is corrected in the same session. Precedence without a remedy becomes a standing excuse for drift.

The house rules name **"potentially"** in the hedging cut list, so it is banned here. The one divergence is in [Plain words](voice-plain-words.md#one-documented-divergence).

## The parts

| Part | What it covers |
| --- | --- |
| [Machine rules](voice-machine-rules.md) | Block on the certain, warn on the likely. No em dashes, no bare figures, one idea per sentence |
| [Plain words](voice-plain-words.md) | Hedge words, AI tells, and the one documented divergence |
| [Judgement rules](voice-judgement.md) | Labelled speculation, the timeline, the reader who will check, and two failure modes no lint can catch |
| [Terminology and lineage](voice-terminology.md) | The project is Space Peak, and where this voice comes from |
| [Map and site](voice-map-and-site.md) | Visual voice on the map, and figures on the site |

## What this doctrine does not cover yet

Deliberate gaps, to be filled when there is something real to say, not filled now for completeness:

- Tone in long-form versus short-form. There is no evidence yet.
- Visual voice for the SVGs. The map has its convention, in [Map and site](voice-map-and-site.md); the three SVGs predate it.
