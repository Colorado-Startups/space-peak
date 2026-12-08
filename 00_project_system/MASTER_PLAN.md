# MASTER_PLAN.md - Space Peak decisions

Paul's dated decisions for Space Peak, each kept word for word. The 2026-07-14 plan they answered is done and lives in git history. Next work is on the [project board](https://github.com/orgs/Colorado-Startups/projects/11).

```mermaid
flowchart LR
  A["2026-10-05<br/>Publish"] --> B["2026-11-12<br/>Open source"] --> C["2026-11-16<br/>spacepeak.co"] --> D["2026-11-27<br/>Odds approved"] --> E["2026-11-28<br/>Live"]
```

## Decisions

### Decision 2026-10-05: Publish, standalone (UA 1.1)

Paul chose option (b), **Publish**, under the Space Peak name, standalone rather than under the Photon Mountain umbrella. Phase 3 is active; Phases 2 and 4 are struck, as the Phase 1 exit criteria require. The decision was recorded in `README.md` and `CLAUDE.md` on 2026-10-05; this entry, added 2026-11-12, puts it under the dated heading Phase 1 asks for.

### Decision 2026-11-12: Open source

Paul asked for Space Peak to be an open-source repository, so outside contributors and the Colorado Startups community can contribute. The repository becomes public. On licensing, Paul said the same day: "as lenient as possible for everything... we're not gonna try and enforce it." Content is CC0 1.0; code is CC0 1.0 OR 0BSD.

A public repository is not publication of the thought-leadership piece. UA 3.2 still governs that piece: it is posted, placed or sent only on the owner's action.

### Decision 2026-11-16: spacepeak.co, and the hard lines are gone

Paul bought spacepeak.co. Space Peak's venue is a standalone website there, not one written piece, which settles the venue question in UA 3.2. Paul gives the production go-live.

The same day, Paul removed the repository's hard lines: the Blanca Peak and Crestones exclusions, their frozen register rows and the blocking hook, the ban on deploying, and the rule that a draft adds no facts beyond the brief. New facts are welcome with a register row and a source. Phase 3 now builds the website.

### Decision 2026-11-27: the five odds approved

Paul approved the five estimates on the home page, Q-01 to Q-05, in chat on 2026-11-27. His words were "Approve all five".

Each file in `data/estimates/` now says `approved: true` and `approved_on: 2026-11-27`. The site tags each one "estimate", not "draft estimate". No chance, question, reasoning, date or source changed. Each register row stays `open` until its question resolves.

### Decision 2026-11-28: Live on spacepeak.co

Paul said "go live" on 2026-11-28. spacepeak.co serves the site, and www redirects to it. The preview stays out of search ([#211](https://github.com/Colorado-Startups/space-peak/issues/211)).
