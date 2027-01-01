---
name: un-slop-ui
description: Design and build product UI that does not look or behave like generic AI output. Use BEFORE creating or changing any screen, component, form, table, chart, modal, drawer, empty state or visible copy, in any framework, even if the request does not say "design" ("add a filter to the catalog", "new settings page", "fix the mobile layout", "make this look less AI"). Covers composing from the project's own library, tokens, every loading/empty/error/pending state, stale data when people switch quickly, 360 px layouts, contrast, touch targets, focus and copy, with a script that finds common problems. To review a screen or PR that already exists, use un-slop-ui-review.
---

# un-slop-ui

Generic AI interfaces fail in two ways. They **look** interchangeable, and they **behave** like a demo: one happy
state, a disabled button that explains nothing, text that breaks at 360 px. Most of this skill is about the second
kind, because that is what people notice after the first minute.

The rules come from real review findings in a production app, not from taste. When the project's own design system
or docs disagree with this file, the project wins.

## Before you draw anything

1. Read the project's tokens, component library and one finished screen that solves something similar.
2. Name the pattern (see [layout-and-patterns](references/layout-and-patterns.md)): module page, detail drawer,
   full-screen wizard, settings, or dashboard. If none fits, say why before inventing one.
3. List the states this screen can be in. If the list has one item, it is not finished.
4. If there is a reference design, open it next to your result. Passing the rules is not the same as matching it.

## Non-negotiables

1. **Library first.** Every control comes from the project's components. A missing piece goes into the library with
   an example and a test, not into the screen as loose CSS.
2. **Tokens only.** No literal colors, radii or shadows in screens. Never write `var(--token, 12px)`: the fallback
   hides a token that does not exist.
3. **Fill color is not text color.** The brand color that works as a button fill often fails as text. Use a separate
   token for brand-colored text and check its contrast.
4. **The primary action is never disabled by validation.** Let people press it, then explain what is missing next to
   the action and focus the field. While it runs, show a verb ("Saving…").
5. **One filled primary action visible at a time.**
6. **Four states for every read or write:** first load, in flight, success and error with a way out. Empty is a fifth
   when the list can be empty. See [states-and-async](references/states-and-async.md).
7. **Skeletons only on first load.** Refreshing or filtering keeps the current data on screen.
8. **A → B → A is safe.** If someone switches account, branch or filter quickly, a late answer for B never appears
   under A.
9. **No horizontal overflow at 360 px.** Flex and grid children with dynamic text get `min-width: 0`. Only an
   intentional scroller (table, tabs) scrolls sideways.
10. **Targets and focus.** About 40 px with a mouse, 44 px with touch. Never remove the `:focus-visible` outline.
11. **AA contrast in light and dark.** Placeholder gray is for placeholders only.
12. **Copy says what happens.** Verb + object on buttons, no "OK" or "Submit", no raw error codes. See
    [copy-and-a11y](references/copy-and-a11y.md).

## Tells of a generic interface

Each one is fine when the product calls for it. Together, and without a reason, they read as unfinished.

| Tell | Ask instead |
|---|---|
| Purple-to-blue gradients, gradient headlines, glows | What does this brand already use? |
| Three identical cards with an icon, a title and a sentence | Which of the three matters most? Make that visible |
| Every block is a rounded card with a shadow | Would a divider or spacing separate this better? |
| Emoji used as icons | Is there an icon set in the project? |
| A hero-sized title inside a work screen | What does the person need in the first 300 px? |
| KPIs with invented numbers or deltas with no comparison period | Is there real data? If not, do not show the KPI |
| "Seamless", "powerful", "effortless" | What does it do, in the user's words? |
| Animation on everything | What changed that the motion helps explain? |

## Pick the right piece

| Need | Use | Not |
|---|---|---|
| Confirm something destructive | Confirm dialog that names the consequence | A toast after the fact |
| View or edit an item without losing the list | Drawer; bottom sheet on phones | A new page |
| Short form over the page | Modal | A drawer with two fields |
| Persistent warning on the screen | Inline alert | A toast that disappears |
| Brief confirmation that something finished | Toast, about 4 s | A modal to close |
| Failed read | Inline error with retry | An empty state |
| 2–4 exclusive options | Segmented control or radio group | A select |
| Long list of options | Searchable select | A select with 200 rows |
| Comparable records with columns | Real `<table>` | A grid of cards |
| Boolean setting | Switch | A checkbox that saves on click |
| Name of an icon button | Tooltip plus an accessible name | A tooltip with essential content |

## Workflow

1. **Compose** with the table above. Extend the library first if something is missing.
2. **Build every state**, and test A → B → A with B's response delayed.
3. **Run the checker** on what you touched:
   ```bash
   node <skill>/scripts/check-slop.mjs src/
   ```
   `error` findings are almost always wrong. `review` findings are candidates: look before changing them. Silence one
   line with a comment: `un-slop-ignore <rule-id>`.
4. **Look at it.** Take screenshots at 1440, 1366 and 360 px wide, in light and dark, and with long names and large
   numbers. Measure overflow: `document.documentElement.scrollWidth > innerWidth`.
5. **Get a fresh review** with `un-slop-ui-review`.

## References

Load them when you need them:

- [states-and-async.md](references/states-and-async.md): loading, empty, error, pending and stale data.
- [layout-and-patterns.md](references/layout-and-patterns.md): five screen patterns, overlays and 360 px.
- [color-and-tokens.md](references/color-and-tokens.md): contrast, layers, shadows and token hygiene.
- [copy-and-a11y.md](references/copy-and-a11y.md): copy, forms, focus, screen readers and motion.
