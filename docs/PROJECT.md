# Where the project stands

`00_project_system/MASTER_PLAN.md` gated everything behind one decision: park the idea, publish it, or develop it. That decision is made.

```mermaid
flowchart LR
  D{"Park, publish or develop?"} -- chosen --> P["Publish, under the Space Peak name, standalone"]
  D -. struck .-> K["Phase 2, Park"]
  D -. struck .-> V["Phase 4, Develop"]
  P --> S["Phase 3, done<br/>its venue the spacepeak.co website"]
  S -- "live since 2026-11-28" --> G["spacepeak.co"]
  G --> N["Next: the project board"]
```

| Item | Where it stands |
| --- | --- |
| The decision | **Publish**, under the Space Peak name, as a standalone piece, not under the Photon Mountain umbrella |
| Phase 3 of the master plan | Done. Its venue is the spacepeak.co website (Decision 2026-11-16), live since 2026-11-28 (#212) |
| Phases 2 and 4 | Struck |
| The repository | Public, so anyone can contribute. It is also the source of the spacepeak.co website |
| The production go-live | Paul gave it on 2026-11-28. Every merge to `main` now deploys |
| Next work | The [Space Peak project board](https://github.com/orgs/Colorado-Startups/projects/11) |
| Card pictures | One per card, listed in `docs/cards/cards.json` and drawn by `04_tools/space_peak_cards.py`. A card's body links its picture, since a draft card draws no Mermaid |

## The map

[![Map of the Space Peak region: the loop of I-25, Interquest Pkwy, Powers Blvd, Mesa Ridge Pkwy and US-85 around Colorado Springs and Fountain](https://coloradostartups.org/maps/space-peak.svg)](https://colorado-startups.github.io/space-peak/map/)

The image shows the Colorado Startups region loop, which is the website's definition, not this project's launch complex (register R-01 to R-05). Click it for the live map, which adds the summits in the brief. The image is built and credited by coloradostartups.org, and this repository keeps no copy.
