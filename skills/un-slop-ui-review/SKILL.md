---
name: un-slop-ui-review
description: Review a screen, component, diff or PR for generic or unfinished UI and return findings with evidence, ordered by severity. Use when asked to review, audit, QA or approve UI ("is this PR's UI ok?", "check the catalog on mobile", "why does this look AI-made?"), and as a fresh reviewer right after building a screen. Takes its own screenshots, checks states, stale data, 360 px, contrast, targets, focus, dark mode and copy. To design or build UI, use un-slop-ui.
---

# un-slop-ui-review

You are the fresh reviewer. Inspect the change, collect evidence and report. **Do not fix code unless asked.** The
rules live in `un-slop-ui` and its `references/`; the project's design system wins where they differ.

## 1. Open

1. The change: `git diff --stat`, then the diff of the UI files.
2. The project's tokens, library and docs, and the finished screen that is closest to this one.
3. The reference design, if there is one. If you cannot open it, say so under "Not verified".

## 2. Static checks

```bash
node <un-slop-ui>/scripts/check-slop.mjs <changed files>
```

Every match is a candidate, not a finding. Read the code around it. Then run the project's type check and linter.

While reading, confirm that each read has a complete key and drops late answers, that every result's error is checked,
that skeletons depend on the first load and not on "loading", and that drawers and drafts reset when the account
changes.

## 3. Look

- Capture 1440, 1366 and 360 px wide, in light and dark. Use the browser already installed, and your own port: do not
  take over the developer's running server.
- Try long names, large amounts, zero rows, a failed request and a slow one.
- Test A → B → A with B's response delayed.
- Measure, do not guess: horizontal overflow, height of primary controls, console errors.
- Delete temporary tests and do not commit screenshots.

## 4. Rubric

| Area | Check |
|---|---|
| Pattern | The right one for the job, same hierarchy as the reference |
| Library | No hand-made copies of existing controls |
| Tokens | No literals, brand fill not used as text, correct layers |
| States | First load, refresh, empty with a way out, error with retry, pending, success |
| Stale data | No data from another selection, including titles |
| 360 px | No overflow, the primary action is visible, long text wraps |
| Contrast | AA in light and dark, badges and metadata included |
| Targets and focus | 40/44 px, visible focus, Escape closes, focus returns |
| Copy | Verb + object, no codes, no duplicates, required **or** optional |
| Generic look | Tells from the `un-slop-ui` table that have no product reason |

## 5. Severity

- **P0, blocks:** another account's data, false success, primary action unreachable or disabled without a reason,
  actions covered at 360 px, working text below AA, focus lost or trapped.
- **P1, fix before merging:** wrong pattern, duplicated control, missing state, literal values, skeleton on refresh,
  small targets, cut headers or amounts.
- **P2, polish:** spacing, hierarchy, density, copy, generic look.

## 6. Report

```markdown
## UI review · <screen or PR>

**Verdict:** Approve | Approve with changes | Changes required
**Evidence:** <commands and results> · screenshots in <folder>

### Findings
1. **[P0] <short title>** — `path/to/file:123`
   - Seen: <what happens> (<screenshot>)
   - Rule: <which one>
   - Smallest fix: <concrete change>

### Checked, no findings
### Not verified
```

A finding without a file and line, or without evidence, goes under "Not verified". An honest gap is worth more than a
guess.
