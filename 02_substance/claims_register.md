# Claims Register

*The keystone file of this repository. Created 2026-10-05 from `Space-Peak-Concept-Brief.md`.*

## What this is

Every checkable claim in the Space Peak material, with a status. The concept brief states its own discipline in its subtitle: a speculative venture thesis, not an engineering proposal, where every fact about a specific mountain is a starting point for real diligence rather than a verified site assessment. `00_project_system/MASTER_PLAN.md` carries that forward. Any step that touches a mountain fact treats it as unverified until diligenced.

This file is how that discipline becomes something a machine can check. `.github/workflows/ci.yml` runs `04_tools/space_peak_claims.py` over every tracked Markdown file on a pull request. It warns and never blocks.

**For writers:** give a checkable claim a row, and label it as [Labelling an unconfirmed figure](#labelling-an-unconfirmed-figure) says.

## Status vocabulary

| Status | Meaning |
| --- | --- |
| `unverified` | From the brief, and still to be checked against a source. [Label it](#labelling-an-unconfirmed-figure). |
| `verified` | Confirmed against a cited source. The source column is filled. |
| `corrected` | Checked, and the brief was wrong. The corrected value is authoritative. |
| `unverifiable` | Checked, and no public source settles it. [Label it](#labelling-an-unconfirmed-figure), or drop the claim. |
| `open` | A live decision, not a fact awaiting diligence. |

## Labelling an unconfirmed figure

This is the one statement of the rule. Every other file links here.

A reader must see that a figure is unconfirmed without inferring it from the tone of the piece. An `unverified` or `unverifiable` row is unconfirmed.

| Status | In Markdown: the brief, memos, docs | On the site |
| --- | --- | --- |
| `verified`, `corrected` | Its source, or the register row that cites it, in the same sentence | The value, then a small "source" link |
| `unverified` | "unverified" or "speculative" in the same sentence, as in "~12,300 (unverified)" | The value with no link. The page says once that such figures are unconfirmed: `UNPROVEN_NOTE` in `site/src/components/figure.ts` |
| `unverifiable` | It says no public source settles the claim, or drops it | As `unverified` |
| `open` | It says the row is an estimate or a decision, never a fact | The odds cards say "estimate" |

Paul set the site column on 2026-11-28 (issue #153). A page shows no status chip, claim ID or read date. This file and `/data/claims.json` keep them.

The site takes a confirmed figure's link from the first URL in its Source cell, or from the row it cites ("Per P-03"). G- and R- rows take their section's source. A confirmed row with none of these shows no link, as S-18 would.

**A goal or a meaning is not a claim.** The home page's "The peak of flight, the gateway to space." is what the region means, not a factual claim. Paul set it on 2026-11-28 (brand decision 67). It needs no row and no label. A goal with a number still names itself a goal, per the no-bare-figures warning in `01_doctrine/voice-machine-rules.md`.

`04_tools/space_peak_claims.py` warns (`unlabeled-claim`) when an `unverified` place claim has no cue in its sentence. Its cues, in `04_tools/space_peak_rules.json`, are wider than this rule, so a clean run is not proof.

## Site table claims

Transcribed from the brief's site tour. Every elevation, ownership status, land status, and firing-lane claim below is `unverified` until checked against a public source. Every elevation (S-01, S-04, S-07, S-10, S-14, S-17 and S-19), and S-03, S-05, S-06, S-09, S-16, S-18 and S-20, have been checked.

| ID | Site | Claim | Status | Source | Notes |
| --- | --- | --- | --- | --- | --- |
| S-01 | Greenhorn / Wet Mtns | Elevation 12,353 ft | `corrected` | NGS datasheet HK0512, https://www.ngs.noaa.gov/cgi-bin/ds_mark.prl?PidBox=HK0512, read 2026-11-28; USGS Elevation Point Query Service, https://epqs.nationalmap.gov/v1/json?x=-105.01336&y=37.881432&wkid=4326&units=Feet&includeDate=true, read 2026-11-28 | Corrected 2026-11-28. Was "Elevation about 12,300 ft". The new figure is in feet above NAVD 88, as in S-04. USGS set the mark in 1967 on the mountain's highest point, per NGS. NGS reports 3,765.1 m, or 12,353 ft, from 12,348 ft in NGVD 29. The USGS query reports 1 m lidar dated 2018-11-06. Its highest of about 180 queries near the mark reports 12,352.1 ft |
| S-02 | Greenhorn / Wet Mtns | Fires east over Pinon Canyon Army live-fire land | `unverified` | | Corridor control is the whole engineering argument for this site. A search on 2026-11-27, a lead and not a read, found live fire at the Pinon Canyon Maneuver Site limited to .50 caliber and below in late 2025. Army plans from 2025 and 2026 would add larger weapons |
| S-03 | Greenhorn / Wet Mtns | Federal land, in the Greenhorn Mountain Wilderness | `verified` | Wilderness.net, https://wilderness.net/visit-wilderness/?ID=223, read 2026-12-07; Forest Service wilderness layer, https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_Wilderness_01/MapServer/0/query?geometry=-105.01320%2C37.88145&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json, read 2026-12-07. | Verified 2026-12-07. Was "Federal land", unverified. The wilderness layer was queried at the GNIS summit (G-01). It returns the Greenhorn Mountain Wilderness. The Forest Service ownership layer (https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_BasicOwnership_01/MapServer/0/query?geometry=-105.01320%2C37.88145&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json, read 2026-12-07) returns its own land, in the Pike and San Isabel National Forests. Wilderness.net gives its law as Public Law 103-77 of 1993-08-13. The summit is about 2 km inside the boundary, by this check's own measure. The brief's risk register rates national forest land brutal |
| S-04 | Culebra Peak | Elevation 14,053 ft | `corrected` | USGS Elevation Point Query Service, https://epqs.nationalmap.gov/v1/json?x=-105.18581&y=37.12236&wkid=4326&units=Feet&includeDate=true, read 2026-11-28; NGS NCAT, https://geodesy.noaa.gov/api/ncat/llh?lat=37.1222185&lon=-105.1857672&inDatum=NAD83%282011%29&outDatum=NAD83%282011%29&inVertDatum=NGVD29&outVertDatum=NAVD88&orthoHt=4281.526, read 2026-11-28 | Corrected 2026-11-28. Was "Elevation 14,047 ft". The new figure is in feet above NAVD 88, as is the lidar. The USGS query reads 1 m 3DEP lidar flown 2020-03-05. The highest of about 150 lidar queries, 10 m and then 2 m apart, reads 14,053.5 ft, at 37.12236 N, 105.18581 W. The USGS link is that query. NGS's converter, VERTCON 3.0, puts NAVD 88 1.793 m, about 5.9 ft, above the older NGVD 29 at the summit. So 14,047 ft in NGVD 29 is 14,053 ft in NAVD 88. The brief gives no source for 14,047 ft. The USGS Culebra Peak 7.5-minute quad, 1967, prints 14047 at the summit (https://prd-tnm.s3.amazonaws.com/StagedProducts/Maps/HistoricalTopo/PDF/CO/24000/CO_Culebra%20Peak_466861_1967_24000_geo.pdf, read 2026-12-07). Its figure matches the brief's. Its collar names the vertical datum only as mean sea level, so reading 14,047 ft as NGVD 29 above is an inference. The Colorado Sun (J. Brown, 2026-05-14, read 2026-11-28) also gives 14,053 ft. GNIS 193131 gives no elevation. NGS has no summit datasheet; its nearest mark, TP CULEBRA (HK0578), 0.4 mi off, has no published height |
| S-05 | Culebra Peak | Colorado's southernmost 14er, about 37.1 N | `corrected` | Wikipedia, List of Colorado fourteeners, https://en.wikipedia.org/wiki/List_of_Colorado_fourteeners, read 2026-11-27 | Corrected. Was "Southernmost 14er". Mount Whitney in California lies further south. GNIS 269051 puts it at 36.57858 N, queried 2026-11-27 as in Site coordinates. NPS gives its summit as 14,505 ft (https://www.nps.gov/seki/planyourvisit/whitney.htm, read 2026-11-27). The list puts Culebra at 37.1224 N and the next, Little Bear Peak, at 37.5666 N. Latitude drives the spin argument |
| S-06 | Culebra Peak | Privately owned, Cielo Vista Ranch, single landowner | `verified` | The Colorado Sun, J. Brown, Sheep win in San Luis Valley livestock vs. billionaire ranch owner battle, 2026-05-14, https://coloradosun.com/2026/05/14/san-luis-ranch-land-battle-fence/, read 2026-11-28; The Colorado Sun, J. Brown, Colorado should buy part of San Luis Valley ranch at the center of a long-running land battle, report says, 2026-10-08, https://coloradosun.com/2026/10/08/san-luis-valley-land-battle-salazar-report/, read 2026-11-28 | Verified 2026-11-28. The May article says William Harrison owns the land and shares rights with heirs of the 1844 Sangre de Cristo Land Grant. It names Culebra Peak as the ranch's tallest mountain. Heirs hold access rights under Lobato v. Taylor, filed 1981. A special master's ruling that May kept their grazing but ended firewood collection in a 233-acre buffer around Harrison's new house. The October article says Harrison bought the ranch in 2017 for $105 million and declined to sell all of it to the state. It reports a state envoy's recommendation that Colorado buy about 10,000 acres of the ranch. The Next Summit (A. Derr, 2026-10-09, https://thenextsummit.org/colorado-may-buy-10000-acres-of-cielo-vista-ranch-culebra/, read 2026-11-28) adds that the envoy's report never names Culebra. It also says the report gave the parties 45 days to agree. That window closed about 2026-11-21, and searches on 2026-11-28 found no deal reported. A purchase would put a second owner on the ranch, and on Culebra if the parcel includes it. The Sun gives the ranch as 77,000 acres in May and 83,000 in October |
| S-07 | Spanish Peaks | Elevation about 13,600 ft at West Spanish Peak | `verified` | USGS Elevation Point Query Service, https://epqs.nationalmap.gov/v1/json?x=-104.99382&y=37.375828&wkid=4326&units=Feet&includeDate=true, read 2026-11-28 | Verified 2026-11-28. The figure is for West Spanish Peak, the site's pin (G-03), in feet above NAVD 88, as in S-04. The USGS query reports 1 m lidar dated 2018-11-06. Its highest of over 1,000 queries reports 13,583.4 ft, at 37.37583 N, 104.99382 W. Queries up to 1 km from both GNIS points reported nothing higher. NGS's summit mark, HK0487, has no published height |
| S-08 | Spanish Peaks | Open southeast shot over Comanche National Grassland | `unverified` | | |
| S-09 | Spanish Peaks | Federal land, in the Spanish Peaks Wilderness | `verified` | Wilderness.net, https://wilderness.net/visit-wilderness/?ID=572, read 2026-12-07; Forest Service wilderness layer, https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_Wilderness_01/MapServer/0/query?geometry=-104.99382%2C37.375828&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json, read 2026-12-07 | Verified 2026-12-07. Was "Federal land", unverified. The wilderness layer was queried at West Spanish Peak's highest lidar point (S-07) and at East Spanish Peak, GNIS 194412, 37.39339 N, 104.91983 W. Each returns the Spanish Peaks Wilderness. The Forest Service ownership layer (https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_BasicOwnership_01/MapServer/0/query?geometry=-104.99382%2C37.375828&geometryType=esriGeometryPoint&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=false&f=json, read 2026-12-07) returns its own land at both, in the Pike and San Isabel National Forests. Wilderness.net gives its law as Public Law 106-456 of 2000-11-07. The summits are about 1.5 km and 0.9 km inside the boundary, by this check's own measure. The brief's risk register rates national forest land brutal |
| S-10 | Almagre (Baldy) | Elevation 12,372 ft | `corrected` | USGS Elevation Point Query Service, https://epqs.nationalmap.gov/v1/json?x=-104.993549&y=38.791459&wkid=4326&units=Feet&includeDate=true, read 2026-11-28; NGS NCAT, https://geodesy.noaa.gov/api/ncat/llh?lat=38.791459&lon=-104.993549&inDatum=NAD83%282011%29&outDatum=NAD83%282011%29&inVertDatum=NGVD29&outVertDatum=NAVD88&orthoHt=3769.462, read 2026-11-28 | Corrected 2026-11-28. Was "Elevation 12,367 ft". The new figure is in feet above NAVD 88, as in S-04. The USGS query reports 1 m lidar dated 2023-09-01. Its highest of about 180 queries reports 12,372.2 ft, at 38.79146 N, 104.99355 W. NGS's converter, VERTCON 3.0, makes 12,367 ft in NGVD 29 12,372.0 ft in NAVD 88 there. The brief gives no source for 12,367 ft. NGS publishes no summit height; its nearest mark with one, BALDY (JK1227), is 2.6 km south |
| S-11 | Almagre (Baldy) | Same granite batholith as Pikes | `unverified` | | |
| S-12 | Almagre (Baldy) | USFS land; city watershed on its flanks | `unverified` | | |
| S-13 | Almagre (Baldy) | Southeast lane runs over Fort Carson ranges | `unverified` | | Lane claim, same class as S-02 and S-08 |
| S-14 | Pikes Peak | Elevation 14,115 ft | `verified` | NGS datasheet JK1242, https://www.ngs.noaa.gov/cgi-bin/ds_mark.prl?PidBox=JK1242, read 2026-11-28 | Verified 2026-11-28. The figure is in feet above NAVD 88, as in S-04. Its 1912 description puts the station on the summit. NGS reports 4,302.36 m, or 14,115.3 ft, from a leveled 14,109.7 ft in NGVD 29. USGS lidar dated 2023-09-01 reports at most 14,109.6 ft near the mark, in about 180 queries. This check did not explain that gap of about 6 ft. The claim rests on the NGS height; the gap is a lead for a recheck |
| S-15 | Pikes Peak | About 39 N; fires east over Kansas and metro | `unverified` | | |
| S-16 | Pikes Peak | National Historic Landmark | `verified` | NPS, List of NHLs by State, https://www.nps.gov/subjects/nationalhistoriclandmarks/list-of-nhls-by-state.htm, read 2026-11-16 | Listed as "Pike's Peak - 07/04/61, El Paso County, CO" among Colorado's designated NHLs, not the "determined eligible" list |
| S-17 | Crestones / Sand Dunes | Elevation 14,297 ft at Crestone Peak | `corrected` | USGS Elevation Point Query Service, https://epqs.nationalmap.gov/v1/json?x=-105.585411&y=37.966851&wkid=4326&units=Feet&includeDate=true, read 2026-11-28 | Corrected 2026-11-28. Was "Elevation about 14,000 ft", per the brief. The pin is G-07. The figure is in feet above NAVD 88, as in S-04. The USGS query reports 1 m lidar dated 2019-06-04. Its highest of about 200 queries reports 14,296.5 ft, at 37.96685 N, 105.58541 W. NGS publishes no summit height |
| S-18 | Crestones / Sand Dunes | Great Sand Dunes National Park & Preserve; the Crestones in the Sangre de Cristo Wilderness, Rio Grande National Forest, beside it | `verified` | USGS Geolex (Crestone Peak quadrangle); NPS Great Sand Dunes "Nearby attractions" | No URL yet, so it would show without a link |
| S-19 | Blanca Peak | Elevation 14,349 ft | `corrected` | USGS Elevation Point Query Service, https://epqs.nationalmap.gov/v1/json?x=-105.485661&y=37.57753&wkid=4326&units=Feet&includeDate=true, read 2026-11-28; NGS NCAT, https://geodesy.noaa.gov/api/ncat/llh?lat=37.57753&lon=-105.485661&inDatum=NAD83%282011%29&outDatum=NAD83%282011%29&inVertDatum=NGVD29&outVertDatum=NAVD88&orthoHt=4372.356, read 2026-11-28 | Corrected 2026-11-28. Was "Elevation 14,345 ft". The new figure is in feet above NAVD 88, as in S-04. The USGS query reports 1 m lidar dated 2020-03-05. Its highest of about 180 queries reports 14,349.3 ft, at 37.57753 N, 105.48566 W. NGS's converter, VERTCON 3.0, makes 14,345 ft in NGVD 29 14,351.0 ft in NAVD 88 there, 1.7 ft above the lidar. The brief gives no source for 14,345 ft. NGS's summit mark, HK0514, has no published height |
| S-20 | Blanca Peak | Sisnaajini, sacred to the Navajo | `verified` | Great Sand Dunes NPP photo caption, 2016-12-08, https://commons.wikimedia.org/wiki/File:Blanca_Peak_(Sisnaajini)_(32221679993).jpg, read 2026-11-27 | Verified 2026-11-27. The park's caption calls it one of four sacred mountains to the Navajo. It gives the name as Sisnaajini, Dawn or White Shell Mountain. Credited NPS/Patrick Myers, from the park's Flickr account greatsanddunesnpp. The brief spells it Sisnaajiní |
| S-21 | Culebra Peak | Private-deal complexity; watershed | `unverified` | | The brief's veto for Culebra |

## Site coordinates

Added 2026-11-15 for the map in `03_deliverables/map/`. Each row places one summit and says nothing else about it. A coordinate is the point USGS GNIS gives for the named summit, rounded to five decimal places. It verifies where the summit is, not any claim about it. The `S-` rows above keep their own status.

Every source is one public query of The National Map Gazetteer (USGS GNIS), layer 5, Landforms, run 2026-11-15:

`https://carto.nationalmap.gov/arcgis/rest/services/geonames/MapServer/5/query?where=gaz_name='NAME' AND state_alpha='CO'&outFields=*&outSR=4326&f=json`

`NAME` is the GNIS name in the Claim column. The feature ID is the `gaz_id` the query returns.

| ID | Site | Claim | Status | Source | Notes |
| --- | --- | --- | --- | --- | --- |
| G-01 | Greenhorn / Wet Mtns | Greenhorn Mountain, 37.88145 N, 105.01320 W, per GNIS | `verified` | GNIS 192544 | Not GNIS 175778, an Eagle County namesake |
| G-02 | Culebra Peak | Culebra Peak, 37.12222 N, 105.18578 W, per GNIS | `verified` | GNIS 193131 | Agrees with the latitude in S-05 |
| G-03 | Spanish Peaks | West Spanish Peak, 37.37567 N, 104.99370 W, per GNIS | `verified` | GNIS 194402 | One pin for the pair; see below |
| G-04 | Almagre (Baldy) | Almagre Mountain, 38.79119 N, 104.99346 W, per GNIS | `verified` | GNIS 193402 | "Baldy" is the brief's nickname |
| G-05 | Pikes Peak | Pikes Peak, 38.84059 N, 105.04491 W, per GNIS | `verified` | GNIS 204770 | |
| G-06 | Blanca Peak | Blanca Peak, 37.57757 N, 105.48561 W, per GNIS | `verified` | GNIS 192735 | |
| G-07 | Crestones / Sand Dunes | Crestone Peak, 37.96682 N, 105.58540 W, per GNIS | `verified` | GNIS 192423 | One pin for the site; see below |

Notes the table cannot hold:

- **G-03.** The brief names the Spanish Peaks as a pair. The map pins one summit per brief site, and this is the western one. GNIS returns two points for this feature, about 150 m apart per that query, and the map uses the first. East Spanish Peak is GNIS 194412.
- **G-07.** The brief names the Crestones and Great Sand Dunes as one site. The map pins Crestone Peak for it.

## The Colorado Startups region loop

These rows record the website's definition, not this repository's. On coloradostartups.org, "Space Peak" is also the Colorado Startups region for Colorado Springs and Fountain. That region is a loop of major roads. It is not a launch complex and says nothing about where a mass driver would go. The map draws it as its own layer. spacepeak.co now labels its region Southern Colorado ([brand plan §7](https://github.com/Colorado-Startups/brand/blob/97932f439f6b894b3d804374d674f4b99b20936e/docs/brand-update/plan-r4.md#7-regions-symbols-3d-and-motion)). Its loop and towns wait for Paul's word.

Every row cites one source: `Colorado-Startups/coloradostartups.org`, [data/geo/regions.geojson](https://github.com/Colorado-Startups/coloradostartups.org/blob/37232431f9bab6a2a3cb2e09701642f40b446187/data/geo/regions.geojson), feature `space-peak`, at commit `37232431f9bab6a2a3cb2e09701642f40b446187`. That repository's [data/geo/README.md](https://github.com/Colorado-Startups/coloradostartups.org/blob/37232431f9bab6a2a3cb2e09701642f40b446187/data/geo/README.md) says the loop is traced from US Census TIGERweb road lines and was measured on 2026-11-15.

| ID | Claim | Status | Source | Notes |
| --- | --- | --- | --- | --- |
| R-01 | The loop is closed by I-25, Interquest Pkwy, Powers Blvd, Mesa Ridge Pkwy and US-85 | `verified` | Field `roads` | A proposal, not a legal line |
| R-02 | Its corner cities are Colorado Springs and Fountain | `verified` | Field `cities` | |
| R-03 | It encloses 89 sq mi, per the website | `verified` | Field `area_sq_mi` | A shoelace check of the ring here gave 89.2 sq mi |
| R-04 | Its widest span is 22.7 mi, per the website | `verified` | Field `span_mi` | A haversine check of the ring here gave 22.85 mi |
| R-05 | It is 0.94 times the website's Silicon Valley loop, per the website | `verified` | Field `vs_silicon_valley` | US-101, I-280, CA-84; 95 sq mi, per the website |

## Physics and engineering claims

The brief calls the physics sound and the engineering 2040s-hard. These are the figures carrying that claim. P-01, P-05 and P-09 are cited; P-02 and P-03 were corrected on 2026-11-16.

| ID | Claim | Status | Source | Notes |
| --- | --- | --- | --- | --- |
| P-01 | Low Earth orbit at space-station height takes about 17,500 mph sideways | `verified` | NASA, What Is Microgravity? (Grades 5-8), https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-grades-5-8/, read 2026-11-16 | NASA gives the station's speed as 17,500 mph and says an orbiting craft moves fast enough that its fall matches Earth's curve |
| P-02 | Exiting at 12,000 to 14,000 ft leaves about 36 to 41 percent of atmospheric mass below the muzzle, per NASA Glenn's model | `corrected` | NASA Glenn, Earth Atmosphere Model, https://www.grc.nasa.gov/www/k-12/airplane/atmos.html, read 2026-11-16 | Was "about 40 percent". Troposphere model: T = 59 - 0.00356 h (F), p = 2116 [(T + 459.7)/518.6]^5.256 (lb/ft2). At 12,000 ft p = 1,348, so 1 - 1,348/2,116 = 36.3% below; at 14,000 ft p = 1,246, so 41.1% below. Mass below scales with the pressure drop |
| P-03 | About 200 g, a design target, over about a 10 mile run reaches about 8 km/s | `corrected` | OpenStax, University Physics Volume 1, 3.4 Motion with Constant Acceleration, equation 3.14, https://openstax.org/books/university-physics-volume-1/pages/3-4-motion-with-constant-acceleration, read 2026-11-16; arithmetic in Notes | Was "about a 15 mile run". Per constant acceleration from rest, v^2 = 2ad. Per the target, a = 200 x 9.81 = 1,961 m/s2. Per that, v = 8,000 m/s needs d = 8,000^2 / (2 x 1,961) = 16.3 km, about 10.1 mi. Per the same formula, the brief's 15 mi (24.1 km) at 200 g gives sqrt(2 x 1,961 x 24,140) = 9.7 km/s, and 8 km/s over 15 mi needs about 135 g. The SVG in `03_deliverables/infographics/03-Mass-driver-cross-section.svg` is unchanged |
| P-04 | Humans tap out around 10 g | `unverified` | | Supports the cargo-only-forever claim |
| P-05 | Guided artillery survives 15,000 g | `verified` | National Defense, S. I. Erwin, Army Has High Expectations For Smart Artillery Rounds, 2004-07-01, https://www.nationaldefensemagazine.org/articles/2004/7/1/2004july-army-has-high-expectations-for-smart-artillery-rounds, read 2026-11-28; U.S. Army, Picatinny's Excalibur round debuts in Afghanistan, 2008-03-20, https://www.army.mil/article/8021/picatinnys_excalibur_round_debuts_in_afghanistan, read 2026-11-28 | Verified 2026-11-28. Load-bearing: the existence proof for ruggedization. Excalibur is a satellite-guided 155 mm artillery round. National Defense says its electronics must survive a gun launch 15,000 times the force of gravity. The Army reports it fired in combat in Iraq, then first in Afghanistan on 2008-02-25. The Army says it "proved in Iraq, and now in Afghanistan" that cannon artillery can provide precision fires. Its guidance worked after launch, so it survived that load |
| P-06 | Satellites redesigned to survive about 200 g are the real moat | `unverified` | | The brief's own make-or-break item 1 |
| P-07 | A gigawatt-scale pulse released in seconds | `unverified` | | Sets the power and storage model |
| P-08 | Realistic cadence once an hour or better | `unverified` | | MASTER_PLAN flagged this as the claim most likely to break |
| P-09 | NASA has tested gecko-inspired grippers aboard the space station | `verified` | NASA, Science in Space: Robotic Helpers, https://www.nasa.gov/missions/station/iss-research/science-in-space-robotic-helpers/, read 2026-11-16 | An adhesive gripper on the Astrobee robot "functioned as anticipated". Was "flown by NASA" in the brief's nature footnote |
| P-10 | A vacuum muzzle, a membrane or plasma window, must hold the vacuum as the slug leaves at about 8 km/s | `unverified` | | Make-or-break item 2. The speed is P-03's. The brief says "Mach-23". Per NASA Glenn's model (P-02), air at 14,000 ft is about 260 K. Sound there runs about 324 m/s, from sqrt(1.4 x 287 x 260). So 8 km/s is about Mach 25. A search on 2026-11-27, a lead and not a read, found plasma windows only for particle beams. It also found a SpinLaunch membrane that its far slower projectile breaks |
| P-11 | A mass driver needs a long, clean reliability record before overland launch is approved | `unverified` | | Make-or-break item 3. The words "long clean reliability record" come from the brief's risk register. Per 14 CFR 450.131(a), read 2026-11-27, the FAA counts past flights in a vehicle's failure-probability estimate. The brief adds that no one has shown "nines" yet, which needs a defined bar. A search on 2026-11-27, a lead and not a read, put Falcon 9 Block 5 above 99.8 percent success |
| P-12 | The physics is sound and the engineering is 2040s-hard | `unverified` | | The brief's risk register, its timeline line. A judgment, not a measurement; Q-01 is the dated estimate |
| P-13 | The muzzle vacuum seal and satellite survival at about 200 g, the design target, are unsolved at production scale | `unverified` | | The brief's risk register. P-10 and P-06 are the make-or-break items it rests on |
| P-14 | The brief proposes a muzzle exit at 12,000 to 14,000 ft | `unverified` | | A design choice, not a measurement. P-02 gives the share of air below that height. P-12 and P-13 are held by step 35 |

## Infographic claims

Figures in `03_deliverables/infographics/` with no other row, found by the fact gate (#23). Each SVG still needs its label.

| ID | Claim | Status | Source | Notes |
| --- | --- | --- | --- | --- |
| I-01 | "Aeroshell ablating, about 40 sec of drag" after the muzzle | `unverified` | | `03-Mass-driver-cross-section.svg` |
| I-02 | "High country about 9,000 ft" at the tunnel's foot | `unverified` | | `03-Mass-driver-cross-section.svg` |
| I-03 | The Front Range corridor runs about 180 miles along I-25 | `unverified` | | `01-Aerospace-Alley-map.svg` |
| I-04 | Maxar (satellite imagery) operates in the corridor under that name | `unverified` | | `01-Aerospace-Alley-map.svg`; a search suggests a 2025 rebrand, which needs a primary source |
| I-05 | The tunnel is about 10 mi long at the 200 g design target | `corrected` | Per P-03: OpenStax, University Physics Volume 1, 3.4, equation 3.14, read 2026-11-16 | `03-Mass-driver-cross-section.svg`. The label said "~15 mi"; changed to match P-03 |

## Economic and market claims

| ID | Claim | Status | Source | Notes |
| --- | --- | --- | --- | --- |
| E-01 | A 2019 RTI study for NIST estimates that losing GPS would cost the US about one billion dollars a day | `corrected` | NIST, K. McTigue, Economic Benefits of the Global Positioning System to the U.S. Private Sector Study, 2019-10-02, https://www.nist.gov/news-events/news/2019/10/economic-benefits-global-positioning-system-us-private-sector-study, read 2026-11-28 | Corrected 2026-11-28. Was "GPS loss costs about one billion dollars per day per country". NIST says the study's authors estimate that losing GPS service "would average a $1 billion per-day impact to the nation". RTI International wrote the study, which covers the US alone. So "per country" has no source here. Per the same page, an outage in the April and May planting season could cost up to 50 percent more |
| E-02 | The world made 259 orbital launch attempts in 2024, per SpaceNews | `corrected` | SpaceNews, J. Foust, SpaceX launch surge helps set new global launch record in 2024, 2025-01-01, https://spacenews.com/spacex-launch-surge-helps-set-new-global-launch-record-in-2024/, read 2026-11-28 | Corrected 2026-11-28. Was "About 250 rocket launches worldwide in a busy year". The article counts 259 in 2024, a record then, up 17 percent from 221 in 2023. The count leaves out suborbital launches. It moves yearly; Q-04 tracks the pace since. `/launch/` reads the count and year from this claim |
| E-03 | Reusable rockets already cut dollars per kilogram tenfold | `unverified` | | |
| E-04 | FAA's 2008 Record of Decision backed licensing Spaceport America, an inland New Mexico site, for suborbital launch | `corrected` | 73 FR 79539, https://www.federalregister.gov/documents/2008/12/29/E8-30845, read 2026-11-27 | Corrected. Was "No inland US site has ever had FAA approval for overland launch". The notice gives the FAA's environmental approval to support a Launch Site Operator License for Spaceport America, in Sierra County. Its Final EIS notice, 73 FR 68492 (E8-27149, read 2026-11-27), covers horizontal and vertical suborbital launch. A site license is not a launch license; each launch needs its own under 14 CFR 450 (E-05). Leads, not reads: an FAA-licensed launch from White Sands, New Mexico, in 1989, and an inland site license at Mojave in 2004. Orbital launch from an inland site is unchecked; Q-03 is the estimate for it |
| E-05 | The FAA relationship and a cleared firing lane are a political achievement as much as an engineering one | `unverified` | | Make-or-break item 4. The claim keeps the brief's words. 14 CFR 450.1, read 2026-11-27, sets the requirements for a license to launch. A review on 2026-11-27, still unread here, adds a Part 420 license for a new site and the FAA's term "flight corridor" for a lane. E-04 is the history claim |
| E-06 | A sonic boom corridor over any populated area is a civic fight | `unverified` | | The brief's risk register calls it the city-council problem |
| E-07 | Land status is destiny: National Park, never; sacred peak, never; national forest, brutal; Army range or single private owner, tractable | `unverified` | | The brief's risk register. S-18 and S-20 are why the brief says never to its Crestones / Sand Dunes and Blanca Peak rows. Its last clause overstates how tractable a single private owner is. Culebra is the brief's single-owner site, and its owner is not the only party to a deal there. The Colorado Supreme Court ruled in Lobato v. Taylor, 71 P.3d 938 (Colo. 2002), https://www.courtlistener.com/opinion/2513925/lobato-v-taylor/, read 2026-11-28. It holds that the landowners who sued have implied rights in Taylor's land, now Cielo Vista Ranch, for the access the Beaubien Document details: pasture, firewood and timber. It says those rights should be limited to reasonable use. The Colorado Sun (J. Brown, 2026-05-14, read 2026-11-28) says the owner shares rights with hundreds of land-grant heirs. A special master's ruling, reported that May, kept their grazing. The Sun (2026-10-08, read 2026-11-28) reports a state envoy's finding: trading most of those rights away for more elsewhere has no community support. S-06 cites both articles. S-21, the brief's veto for Culebra, names private-deal complexity but not these rights |
| E-08 | Prove the technology on a coastal mountain with ocean downrange, safely for a decade; then an inland site gets its second interview | `unverified` | | Risk register. It names two example mountains; the claim leaves them out until each has its own row |
| E-09 | Saturn V, first launched in 1967, cost $5,200 per kg to low Earth orbit in 2018 dollars | `verified` | NASA Ames, ICES-2018-81. H. W. Jones, The Recent Large Reduction in Space Launch Cost, Table A2, https://ntrs.nasa.gov/api/citations/20200001093/downloads/20200001093.pdf, read 2026-11-27; NASA, Apollo 4, https://www.nasa.gov/mission/apollo-4/, read 2026-11-27 | $728 million a launch over 140,000 kg. Each cost row divides cost per launch by the most a system can lift to low Earth orbit. The paper's Table A1 dates the Saturn V 1968. NASA's Apollo 4 page gives its first launch as Nov. 9, 1967 |
| E-10 | The 22 systems first flown from 1970 to 2000 averaged $18,500 per kg to low Earth orbit in 2018 dollars | `verified` | NASA Ames, ICES-2018-81. H. W. Jones, section II.A, https://ntrs.nasa.gov/api/citations/20200001093/downloads/20200001093.pdf, read 2026-11-27 | The shuttle is one of the 22. The paper gives a typical range of $10,000 to $32,000 per kg |
| E-11 | The space shuttle, first launched in 1981, cost $61,720 per kg to low Earth orbit in 2018 dollars | `verified` | NASA Ames, ICES-2018-81. H. W. Jones, Tables A1 and A2, https://ntrs.nasa.gov/api/citations/20200001093/downloads/20200001093.pdf, read 2026-11-27 | $1,697 million a launch over 27,500 kg. Table A2 cites Pielke and Byerly (2011) for the cost. The abstract's $54,500 is before inflation |
| E-12 | Falcon 9, first launched in 2010, had a 2018 list price of $2,720 per kg to low Earth orbit | `verified` | NASA Ames, ICES-2018-81. H. W. Jones, Tables A1 and A2, https://ntrs.nasa.gov/api/citations/20200001093/downloads/20200001093.pdf, read 2026-11-27 | SpaceX's 2018 advertised $62 million over 22,800 kg. It is not today's price. Q-05 uses a later price over the reused payload, so it gets a higher figure |
| E-13 | Falcon Heavy, first launched in 2018, had a 2018 list price of $1,410 per kg to low Earth orbit | `verified` | NASA Ames, ICES-2018-81. H. W. Jones, Tables A1 and A2, https://ntrs.nasa.gov/api/citations/20200001093/downloads/20200001093.pdf, read 2026-11-27 | SpaceX's 2018 advertised $90 million over 63,800 kg. It is not today's price |
| E-14 | The choke point in the space economy is cost to orbit | `unverified` | | The brief's thesis, from its one-line pitch. Per ICES-2018-81, by H. W. Jones of NASA Ames, read 2026-11-27, very high launch cost "was long considered the major impediment to space exploration and exploitation" |

## Naming claims

| ID | Claim | Status | Source | Notes |
| --- | --- | --- | --- | --- |
| N-01 | Colorado Springs says its elevation is 6,035 ft | `verified` | City of Colorado Springs, Olympic City USA Facts, https://coloradosprings.gov/olympic-city-usa/page/olympic-city-usa-facts, read 2026-11-28 | Verified 2026-11-28. Was "Colorado Springs sits in a valley at 6,035 ft", per the brief. "In a valley" is now N-05. A city spans many heights. USGS lidar reports 6,008.6 ft at the first point GNIS 204797 gives the city, 38.83389 N, 104.82137 W, read 2026-11-28 |
| N-02 | Colorado Springs was named in 1871, springs actually in Manitou | `unverified` | | |
| N-03 | The opening lines of "America the Beautiful" came to Katharine Lee Bates atop Pikes Peak in 1893 | `corrected` | NPS, Places of Katharine Lee Bates and "America the Beautiful", https://www.nps.gov/articles/000/places-of-katharine-lee-bates-and-america-the-beautiful.htm, read 2026-11-16 | Was "written on the summit". NPS says the lines "first struck" her there; she published the poem in 1895 |
| N-04 | The project name is **Space Peak**. The brief now argues for it too | `corrected` | Decided 2026-10-08, cross-session orchestrator, on Paul's delegation | Was `open`. Route 2 of issue #2: the naming section was rewritten for Space Peak rather than keeping two names. See `01_doctrine/voice-terminology.md` |
| N-05 | Colorado Springs sits in a valley | `unverified` | | Split from N-01 on 2026-11-28. The brief's framing for the name; no source checked |

## Estimates

Probabilities for the site's odds section, one YAML file each in `data/estimates/`. An estimate is an opinion, not a fact. It never counts as verified and never enters schema.org output. Each row stays `open` until its question resolves. Paul approved all five on 2026-11-27.

| ID | Claim | Status | Source | Notes |
| --- | --- | --- | --- | --- |
| Q-01 | A kinetic launcher puts a payload in orbit by 2040, at 7 percent | `open` | `data/estimates/q-01.yaml` | estimate of 2026-11-16, approved by Paul 2026-11-27 |
| Q-02 | A kinetic launcher sends a payload above 100 km by 2035, at 12 percent | `open` | `data/estimates/q-02.yaml` | estimate of 2026-11-16, approved by Paul 2026-11-27 |
| Q-03 | An orbital launch lifts off from an inland US site by 2040, at 12 percent | `open` | `data/estimates/q-03.yaml` | estimate of 2026-11-16, approved by Paul 2026-11-27 |
| Q-04 | The world makes over 500 orbital launch attempts in 2030, at 40 percent | `open` | `data/estimates/q-04.yaml` | estimate of 2026-11-16, approved by Paul 2026-11-27 |
| Q-05 | A published launch price falls below 1,000 dollars per kg by 2035, at 30 percent | `open` | `data/estimates/q-05.yaml` | estimate of 2026-11-16, approved by Paul 2026-11-27 |

## How to add a row

1. Give it an ID in the right series (`S-`, `G-`, `R-`, `P-`, `E-`, `N-`, `I-`, `Q-`).
2. State the claim in one sentence, no em dashes.
3. Start it at `unverified` unless you are adding it with a source in hand.
4. If you verified it, fill the source column with something a reader can follow.

## How to change a row

Status may move from `unverified` to `verified`, `corrected`, or `unverifiable`, always in the same pull request as the evidence. A verification that lives only in a chat log has not happened.
