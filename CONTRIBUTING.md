# Contributing

```mermaid
flowchart LR
  F["Fork and branch"] --> C["git commit -s"]
  C --> P["Pull request to main"]
  P --> K{"ci / ci-ok and DCO"}
  K -- red --> C
  K -- green --> R["A maintainer reads the whole diff"]
  R --> M["Squash merge"]
  M --> W["Colorado-Startups/website deploys spacepeak.co"]
```

Space Peak is open to everyone. Corrections, sources, organisations, tooling fixes and good questions all count. You do not need to be an engineer to help.

Mountain facts live in `02_substance/claims_register.md`, each with its status.

## Ways to help

[SUPPORT.md](SUPPORT.md) lists where each question, issue form and security concern goes. A change ready to go is a pull request, below. An organisation can also arrive as one YAML file in `data/orgs/`.

Issues labelled `good first issue` are a good place to start.

## Making a pull request

1. Fork the repository and clone your fork.
2. Create a branch, write, and commit with a sign-off: `git commit -s`.
3. Push to your fork and open a pull request against `main`. Fill in the template, including the claims checklist.
4. Read the checks, and fix anything red.

| For | Read |
| --- | --- |
| The sign-off, your contribution's licensing, help from an AI agent, and reviewing outside pull requests | [docs/PULL-REQUESTS.md](docs/PULL-REQUESTS.md) |
| What blocks, what warns, and running the checks yourself | [docs/CHECKS.md](docs/CHECKS.md), [docs/RUNNING-CHECKS.md](docs/RUNNING-CHECKS.md) |
| A check that is wrong, two things no check can catch, and changing a rule | [docs/RULES.md](docs/RULES.md) |

### Sources and read dates

| Rule | Checked by |
| --- | --- |
| Every source is an `https` URL with its publisher | Maintained in `Colorado-Startups/website` (`sites/space-peak/pack/anchors.json`) |
| `read` is the ISO date you read it, never a future one | The same schema |
| A quote is 15 words or fewer | The same schema |
| Each fact and location names its source by `id` | The same schema |
| A mountain claim goes in the claims register with its status | `04_tools/space_peak_claims.py` |
| Prose cites as "(Publisher, read 2026-11-16)" | A reviewer, by hand |

## Who decides

Paul (`@paul-co-startups`), founder of Colorado Startups, sets the product and the vision. The maintainers review and merge. A pull request merges when the required checks pass and a maintainer has read the whole diff. Disagreement goes to a Discussion, and Paul makes the final call on product and vision.
