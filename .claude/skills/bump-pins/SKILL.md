---
name: bump-pins
description: Moves the Bastion engine pin and the Tekton pack pin to their newest release tags old enough for the 14-day cooldown goal, in one pull request. Use when either repo publishes a new release.
compatibility: Requires gh signed in and git.
---

# Bump pins

From Tekton (formerly Claudius) `templates/claude/.claude/skills/bump-pins/SKILL.md` at `632c4b3`, which wins. Two changes. Step 1 takes the newest release at least 14 days old, the cooldown goal Bastion's `tools.actions_latest_share` and this repo's Dependabot cooldown wait for. Step 3 also updates `.github/workflows/actions.lock`.

**Hold (#252):** the engine pin `feedd40` is past `v7.2.0` and includes SoulCraft-Org/bastion#726, which the caller check needs for the name `bastion`. Moving back to `v7.2.0` fails `ci / ci-ok`. Bump the engine only to a release that includes #726.

Dependabot bumps action pins (`uses: ...@<sha> # vX`). It never reads `quality/config.json`, so the pack pin moves here.

| Step | Do |
|---|---|
| 1 | The newest release old enough for that 14-day goal: `gh release list -R SoulCraft-Org/bastion --json tagName,publishedAt,isPrerelease` and the same for `SoulCraft-Org/tekton` |
| 2 | Each tag's commit: `git ls-remote https://github.com/<owner>/<repo> refs/tags/<tag>^{}` (no `^{}` line: use the plain tag line) |
| 3 | Replace the engine SHA and its `# vX` comment in every workflow that names it. `ci.yml` and `pages.yml` pin one SHA. Update `.github/workflows/actions.lock` to match |
| 4 | Replace `SoulCraft-Org/tekton@<sha>` in `quality/config.json` `packs` |
| 5 | Read the release notes between the old and new tags for a renamed or removed tab id. A removed id stops the build (exit 2) and names its new tab |
| 6 | Open one pull request. Its pages run is the check: no exit 2, no new "not measured" row |

Never pin a branch name, a short SHA or an untagged commit.
