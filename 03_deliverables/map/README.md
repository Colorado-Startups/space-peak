# Map

The Space Peak map: one MapLibre page over OpenFreeMap with Mapterhorn hillshade, a repository deliverable and the spacepeak.co map's starting point.

```mermaid
flowchart LR
  G("USGS GNIS summits") --> R("claims_register.md") --> B("04_tools/space_peak_map.py") --> D("space_peak_map.geojson") --> P("index.html") --> S("Pages site, /map/")
  W("coloradostartups.org regions.geojson at 3723243") --> R & B
```

## Files

| File | Holds | Made by |
| --- | --- | --- |
| `index.html` | The page: two toggled layers, a facts panel for the loop, and site lists as its accessible alternative | Hand |
| `space_peak_map.geojson` | Every feature the page draws | `04_tools/space_peak_map.py`. Never edit by hand |
| `README.md` | This file | Hand |

## Layers

| Layer | Symbol | Carries | Register rows |
| --- | --- | --- | --- |
| Region loop | Glow, casing and line over a fill | Roads, cities, area, span and size, each sourced | R-01 to R-05 |
| The brief's seven summits | Blue dot, labelled "speculative" | GNIS point and feature ID; each brief claim and its status | G-01 to G-07 and their `S-` rows |

Summits follow register order, not a ranking. Every site in the brief has a GNIS summit, so the map omits none.

| Brief site | Pinned | Register |
| --- | --- | --- |
| The Spanish Peaks, a pair | West Spanish Peak; East Spanish Peak's feature ID is recorded | G-03 |
| The Crestones and Great Sand Dunes | Crestone Peak | G-07 |

The loop is the website's, not this project's: coloradostartups.org's Colorado Startups region for Colorado Springs and Fountain, also named "Space Peak". A loop of major roads, it says nothing about where a mass driver would go.

## Rebuild

The script records the register's git blob and date in `generated`. So rerun it after any register edit: `ci.yml` runs `--check`, which fails while the GeoJSON is stale. `--region-url` prints the region file's URL at the commit the R- rows cite, keeping that pin only in the script.

```bash
curl -fsSL "$(python3 04_tools/space_peak_map.py --region-url)" -o /tmp/regions.geojson
python3 04_tools/space_peak_map.py --region-geojson /tmp/regions.geojson
python3 04_tools/space_peak_map.py --region-geojson /tmp/regions.geojson --check
```

Its `generated` field names the register blob and date; `git hash-object 02_substance/claims_register.md` reproduces the blob. A new coordinate needs a `G-` row with its source first; the script reads nothing else.

## Local view

```bash
cd 03_deliverables/map && python3 -m http.server 3316 --bind 127.0.0.1
```

Open `http://localhost:3316/`. A `file://` page cannot fetch the GeoJSON.

## Credits

Summit points: USGS GNIS, public domain. Region loop: US Census TIGERweb road lines, via the coloradostartups.org repository; Census data is not copyrighted. OpenFreeMap's basemap tiles (OpenMapTiles, OpenStreetMap contributors) and Mapterhorn's terrain load at view time, credited on the map. The data here is CC0. This repository stores no OpenStreetMap data.

## SVGs

| `03_deliverables/infographics/` | Now |
| --- | --- |
| `01-Aerospace-Alley-map.svg` | Brand v5 inks (#255) |
| `02-Springs-corridor-vs-Silicon-Valley.svg` | Brand v5 inks (#256) |
| `03-Mass-driver-cross-section.svg` | The Satellite Sling, painted under code-built labels (#278) |

The site serves none of them.
