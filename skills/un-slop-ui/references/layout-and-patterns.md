# Layout and patterns

Five patterns cover most product screens. Sizes are starting points; the project's own scale wins.

## Module page

Header (title, one secondary and one primary action) → 2–4 KPIs if there is real data → toolbar (search, view,
filters) → table or card grid → detail drawer.

- The open row stays marked. Reopening it does nothing.
- On phones the header often hides its actions. Repeat the primary one in the body, full width.
- "Load more" needs a real button, not only infinite scroll, so the keyboard can reach it.

## Detail drawer

- About 400 px to read, 460 px to edit. Below 640 px it becomes a bottom sheet.
- The header names the item and its state. The fixed footer holds only Cancel and the primary action, and that action
  changes with the active tab. Secondary actions live in the body.
- From 1024 px up, a phone-style bottom sheet becomes a centered modal. Never stretch it across the screen.

## Full-screen wizard

- A rail with the steps, a centered form and, when it helps, a live preview.
- People can go back to finished steps. Going forward validates and explains; the button is never disabled.
- The last step is a summary with the total in large type, and the button states the result: "Confirm receipt · 24
  units".
- Below 1024 px the rail collapses to "Step 2 of 5".

## Settings

- One route per section, so links and Back work. Forms sit in a narrow column (about 350 px); lists can be wider.
- Discard and Save at the end. Saving shows a toast, and it says so if anything else changed.
- When a preset already fills in technical fields, summarize them. Show the fields only for "Other".

## Dashboard

- KPIs first, then a grid where the most important chart is clearly larger. Equal boxes say nothing matters.
- Each widget loads, fails and empties on its own.
- Show a delta only with the period it compares to.

## Holding together at 360 px

- `min-width: 0` on every flex or grid child with dynamic text, plus wrap or clamp. `flex-shrink: 0` on controls.
- Large numbers: test "$1,080,000.00", not "$10". Money cut to "$1,080,0…" is a bug.
- In a scrolling row of tabs, center the active one when it changes.
- A summary inside a card never gets a fixed height or its own scroll.
- Everything in the desktop sidebar has a way in from the phone.
- The sidebar is fully reachable on a 768 px tall laptop.

## Tables

- Use a real `<table>` with `scope` on headers and a caption. Never put `display: flex` on a `<td>`; wrap the content
  in a `div`.
- Numbers align right with tabular figures. Do not fix the width of a text column unless its header fits.

## Overlays

- Menus, date pickers and tooltips rendered in a portal sit above modals and drawers.
- A modal over a drawer dims and blocks the drawer too.
- Escape and Back close the top layer, and focus returns to what opened it.
- Closing a modal does not move the page's scroll.
