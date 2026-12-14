# Start here

| You want to | Go to |
| --- | --- |
| Run checks locally | [3. Set up](#3-set-up-5-min) |
| View live `spacepeak.co` code | [`Colorado-Startups/website`](https://github.com/Colorado-Startups/website) |
| Know where checks run | [7. Where checks run](#7-where-checks-run) |
| Fix a mountain claim | `02_substance/claims_register.md` |

```mermaid
flowchart LR
  A["1. What this is"] --> B["2. One habit"] --> C["3. Set up"] --> D["4. See the checks work"]
  D --> E["5. Where the work is"] --> F["6. Add an organisation"] --> G["7. Where checks run"] --> H["8. Make your first contribution"]
```

## 1. What this is (5 min)

Read `README.md`, then `02_substance/Space-Peak-Concept-Brief.md` as far as "The core insight". You do not need the whole brief yet.

The sentence that matters: a speculative venture thesis, not an engineering proposal. Physics sound, engineering 2040s-hard, every mountain fact unverified.

## 2. One habit (2 min)

Put each checkable claim about a peak in `02_substance/claims_register.md`, with its status.

## 3. Set up (5 min)

Fork the repository on GitHub and clone your fork. You need `python3`.

```bash
python3 04_tools/space_peak_contract_test.py
```

The latest run on `main` should be green on the [Actions page](https://github.com/Colorado-Startups/space-peak/actions/workflows/ci.yml). If it is not, a clean result means nothing: open a Tooling issue.

## 4. See the checks work (3 min)

Worth doing once, so you know what they feel like before they surprise you mid-draft.

A warning, because the check is a heuristic:

```bash
printf 'Mount Democrat reaches 14,148 ft with a clean eastern lane.\n' > /tmp/try.md
python3 04_tools/space_peak_claims.py --register 02_substance/claims_register.md /tmp/try.md
```

And one that passes:

```bash
printf 'Greenhorn Mountain is listed at approximately 12,300 ft, unverified.\n' > /tmp/try.md
python3 04_tools/space_peak_claims.py --register 02_substance/claims_register.md /tmp/try.md
```

## 5. Where the work is (3 min)

The [Space Peak project board](https://github.com/orgs/Colorado-Startups/projects/11): start at Next. Bugs and quick fixes are issues; larger work is a card.

## 6. Add an organisation

| Way | How |
| --- | --- |
| Website PR | Regional anchor records (`sites/space-peak/pack/anchors.json`) live in `Colorado-Startups/website` |
| YAML records | Historical per-org files remain in `data/orgs/`, named by `id` |

## 7. Where checks run

One checker, one test file or the dev server runs on your machine, briefly. Everything else runs in CI: [RUNNING-CHECKS.md](RUNNING-CHECKS.md) says which block runs when.

## 8. Make your first contribution

Pick an issue labelled `good first issue`, or bring a source for any `unverified` row in the claims register. `CONTRIBUTING.md` covers the pull request, the sign-off and what the checks do.
