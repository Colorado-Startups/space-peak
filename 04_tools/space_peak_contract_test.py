#!/usr/bin/env python3
"""space_peak_contract_test.py: assert the gates and the prose still agree.

Required by two house rules in Code-OS rules/writing-and-gates.md:

  "Rules belong in data, not in a regex. Put the terms, tokens and figures
   in one machine-readable file. Have a test assert that every human-facing
   surface still agrees with it."

  "Exempt lists are a smell. A hand-maintained list of files to skip will
   rot. If you need one, it needs its own contract test."

This is that test. It is not a unit test of the checkers; each checker has
its own --self-test for that. This asserts the things that go wrong between
files rather than inside one:

  C1  Every check either checker can emit is classified in severity.
  C2  blocking and warning are disjoint.
  C3  The checks the data file classifies all actually exist in a checker.
  C4  Every exempt entry carries a reason.
  C5  Every exempt glob still matches something in the repository.
  C6  No call site carries its own copy of the exempt list.
  C9  Every hook named in .claude/settings.json exists and is executable.
  C10 Every hook file on disk is actually wired in .claude/settings.json.
  C11 No workflow reimplements a check inline instead of calling a script.
  C13 is_exempt() honours every exempt glob C5 says is live.
  C14 Every Git Crafter pin is one full SHA with its version comment, and
      every Quality pack is pinned by a full SHA.
  C15 .claude/settings.json denies every rule claude_settings.required_deny
      lists in the rules file.

C9 and C10 exist because of the house rule "a comment claiming a call site
that the settings file does not wire is a defect in its own right. Check
the settings file, not the header comment."

Usage:  python3 04_tools/space_peak_contract_test.py
Exit:   0 all contracts hold, 1 a contract is broken, 3 could not check.
"""

import fnmatch
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import space_peak_rules as R  # noqa: E402

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHECKERS = ["04_tools/space_peak_lint.py", "04_tools/space_peak_claims.py"]

results = []


def check(name, ok, detail=""):
    """Record and print one contract's result; return whether it held."""
    results.append((name, ok, detail))
    mark = "OK  " if ok else "FAIL"
    print(f"  {mark} {name}" + (f": {detail}" if detail and not ok else ""))
    return ok


def repo_file(rel):
    """The absolute path of a repo-relative path."""
    return os.path.join(REPO, rel)


def read(rel):
    """A repo file's text."""
    with open(repo_file(rel), encoding="utf-8") as fh:
        return fh.read()


def tracked_paths():
    """Every path that exists in the repository: git-tracked plus on disk.

    The UNION matters. An earlier version returned `git ls-files` whenever
    it was non-empty and only fell back to a walk when it was empty. That
    is wrong in the exact state this repository was built in: after the
    first commit, six files were tracked and the whole tooling scaffold was
    still untracked, so C5 reported nine live exempt globs as stale and the
    commit adding them would have blocked itself.

    C5 asks "does this exempt glob still point at something real", which is
    a question about the filesystem, not about the index. A path that
    exists but is not yet committed is still real.
    """
    found = set()
    try:
        out = subprocess.run(["git", "-C", REPO, "ls-files"],
                             capture_output=True, text=True, timeout=20)
        if out.returncode == 0:
            found.update(p for p in out.stdout.splitlines() if p)
    except (OSError, subprocess.SubprocessError):
        pass
    for root, dirs, files in os.walk(REPO):
        dirs[:] = [d for d in dirs
                   if d not in (".git", "local", "__pycache__", ".venv")]
        for f in files:
            found.add(os.path.relpath(os.path.join(root, f), REPO))
    return sorted(found)


def emitted_checks():
    """Check names the checkers can actually emit.

    Read from the source rather than maintained by hand, so a new check
    cannot be added to a checker without this test noticing it is
    unclassified.
    """
    names = set()
    pat = re.compile(r'severity_of\(rules,\s*"([a-z-]+)"\)')
    for rel in CHECKERS:
        names.update(pat.findall(read(rel)))
    return names


def glob_matches(path, glob):
    """True when an exempt glob covers a path, as C5 and C13 read it."""
    return (fnmatch.fnmatch(path, glob) or path == glob
            or (glob.endswith("/*") and path.startswith(glob[:-1])))


def exempt_samples(entries, paths):
    """Each exempt glob with the first real path it matches, or None."""
    return [(e["glob"], next((p for p in paths if glob_matches(p, e["glob"])), None))
            for e in entries]


def severity_contracts(rules):
    """C1 to C3: every emitted check is classified once, and none is orphaned."""
    print("severity")
    blocking = set(rules["severity"]["blocking"])
    warning = set(rules["severity"]["warning"])
    emitted = emitted_checks()

    check("C1 every emitted check is classified",
          emitted <= (blocking | warning),
          f"unclassified: {sorted(emitted - (blocking | warning))}")
    check("C2 blocking and warning are disjoint",
          not (blocking & warning),
          f"in both: {sorted(blocking & warning)}")
    orphans = (blocking | warning) - emitted
    check("C3 no classified check is orphaned", not orphans,
          f"classified but never emitted: {sorted(orphans)}")


def local_exempt_copies(paths):
    """The workflows and hooks that carry their own copy of is_exempt()."""
    dupes = []
    for rel in paths:
        if not (rel.startswith(".github/workflows/")
                or rel.startswith(".claude/hooks/")):
            continue
        try:
            body = read(rel)
        except (OSError, UnicodeDecodeError):
            continue
        if "is_exempt()" in body and "space_peak_rules" not in body:
            dupes.append(rel)
    return dupes


def exempt_contracts(rules, paths):
    """C4, C5, C6 and C13: the exempt list has reasons, live globs and one copy."""
    print()
    print("exempt list")
    entries = rules["exempt_paths"]["entries"]
    check("C4 every exempt entry has a reason",
          all(e.get("reason") for e in entries),
          f"missing: {[e['glob'] for e in entries if not e.get('reason')]}")

    samples = exempt_samples(entries, paths)
    stale = [glob for glob, sample in samples if sample is None]
    check("C5 every exempt glob still matches a real path", not stale,
          f"stale, would silently widen: {stale}")

    # No call site may carry its own exempt list. An earlier version of this
    # repo duplicated is_exempt() into two shell scripts, which is the drift
    # the house rule names.
    dupes = local_exempt_copies(paths)
    check("C6 no call site carries its own exempt list", not dupes,
          f"local copies found in: {dupes}")

    # C5 tests the globs with its OWN fnmatch. is_exempt() is what actually
    # runs in the hooks and CI. Those two agreeing is not automatic, and
    # when they diverged the result was silent: is_exempt used
    # path.lstrip("./"), which takes a SET OF CHARACTERS rather than a
    # prefix and therefore ate the leading dot of every dotfile path. Every
    # exemption whose glob began with a dot matched nothing, while C5 kept
    # reporting the list healthy. An exempt list that silently matches
    # nothing is the exact rot the house rule warns about, so the contract
    # is tested through the real function.
    dead = [f"{glob} (is_exempt said False for {sample})"
            for glob, sample in samples
            if sample and not R.is_exempt(rules, sample)]
    check("C13 is_exempt() honours every exempt glob", not dead,
          f"globs the real function ignores: {dead}")


def hooks_on_disk(paths):
    """The names of the hook scripts in .claude/hooks/."""
    return {os.path.basename(p) for p in paths
            if p.startswith(".claude/hooks/") and p.endswith(".sh")}


def deny_contract(rules, settings):
    """C15: the settings file denies every rule the rules file requires."""
    deny = set(settings.get("permissions", {}).get("deny", []))
    required = R.terms(rules, "claude_settings", "required_deny")
    lost = [r for r in required if r not in deny]
    check("C15 settings deny every required rule", bool(required) and not lost,
          f"missing deny rules: {lost}" if required else "required_deny is empty")


def hook_contracts(rules, paths):
    """C9, C9b, C10 and C15, read from the settings file, not header comments."""
    print()
    print("hook wiring (settings file, not header comments)")
    settings_rel = ".claude/settings.json"
    if not os.path.exists(repo_file(settings_rel)):
        check("C9 every wired hook exists", False, f"{settings_rel} is absent")
        check("C10 every hook on disk is wired in settings", False,
              f"{settings_rel} is absent")
        return
    settings = json.loads(read(settings_rel))
    wired = set(re.findall(r'\.claude/hooks/([A-Za-z0-9._-]+\.sh)',
                           json.dumps(settings)))

    absent = [h for h in wired if not os.path.exists(
        repo_file(f".claude/hooks/{h}"))]
    check("C9 every wired hook exists", not absent, f"wired but absent: {absent}")

    not_exec = [h for h in wired
                if os.path.exists(repo_file(f".claude/hooks/{h}"))
                and not os.access(repo_file(f".claude/hooks/{h}"), os.X_OK)]
    check("C9b every wired hook is executable", not not_exec,
          f"not executable: {not_exec}")

    unwired = sorted(hooks_on_disk(paths) - wired)
    check("C10 every hook on disk is wired in settings", not unwired,
          f"present but never fires: {unwired}")
    deny_contract(rules, settings)


def ci_contracts(paths):
    """C11: no workflow reimplements a check inline instead of calling a script."""
    print()
    print("CI shape")
    # A workflow may call a script or run a checker. It may not grep for
    # a banned term itself, which is how a gate drifts between a laptop,
    # a web edit, and a cloud agent.
    inline = [rel for rel in paths if rel.startswith(".github/workflows/")
              and re.search(r"grep[^\n]*(—|em.dash|local/)", read(rel))]
    check("C11 no workflow reimplements a check inline", not inline,
          f"inline check logic in: {inline}")


def pin_contracts(paths):
    """C14: one Git Crafter pin by full SHA, and every Quality pack by full SHA."""
    # ci.yml and pages.yml must move together, and a pack's collectors run in
    # CI, so each is pinned like an action (Git Crafter quality/CONFIG.md).
    print()
    print("pins")
    pins = set()
    for rel in paths:
        if rel.startswith(".github/workflows/"):
            pins |= set(re.findall(
                r"SoulCraft-Org/(?:bastion|git-crafter)/\S+@(\S+)( # v\d+\.\d+\.\d+)?",
                read(rel)))
    check("C14 one Git Crafter pin, full SHA with version comment",
          len(pins) == 1 and all(re.fullmatch(r"[0-9a-f]{40}", sha) and tag
                                 for sha, tag in pins),
          f"pins: {sorted(pins)}")
    packs = json.loads(read("quality/config.json")).get("packs", [])
    loose = [p for p in packs if not re.fullmatch(r"[\w.-]+/[\w.-]+@[0-9a-f]{40}", p)]
    check("C14 every Quality pack is pinned by a full SHA", not loose,
          f"not pinned: {loose}")


def report():
    """Prints the verdict and returns the exit code."""
    print()
    failed = [n for n, ok, _ in results if not ok]
    if failed:
        print(f"contract test: FAIL ({len(failed)} of {len(results)})")
        for n in failed:
            print(f"  broken: {n}")
        return R.EXIT_BLOCKED
    print(f"contract test: PASS ({len(results)} contracts)")
    return R.EXIT_OK


def main():
    """Runs every contract and returns the exit code."""
    rules = R.load_rules()
    paths = tracked_paths()
    print("Space Peak contract test")
    print()
    severity_contracts(rules)
    exempt_contracts(rules, paths)
    hook_contracts(rules, paths)
    ci_contracts(paths)
    pin_contracts(paths)
    return report()


if __name__ == "__main__":
    sys.exit(R.run_guarded(lambda _argv=None: main()))
