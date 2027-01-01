# Copy and accessibility

## Copy

- Write the way the business talks to its own team, in the user's language and dialect. Pick one form of address and
  keep it.
- Buttons are verb + object, with the result when it helps: "Archive product", "Create product · 6 variants".
- No final period on labels, buttons, titles, tabs, badges or one-sentence toasts.
- Confirmations ask with the real name and state the consequence: "Archive Linen blouse? It stops being sold. Past
  sales do not change." The button repeats the verb.
- Errors say what happened and what to do next. A warning does not block.
- Do not say the same thing twice: in the header and the section, or in an alert and a toast.
- A placeholder must not look like a loaded value.
- Check plurals ("1 payments"), and use the same currency name everywhere.
- In a product used by several industries, the nouns come from configuration. Do not hard-code "shirt" or "patient".

## Numbers and dates

- Format money in one shared function, from integers or decimals. Never `toFixed` on a float.
- Show dates in the business's time zone. "Today" in UTC is tomorrow for part of the evening in the Americas.

## Forms

- Mark required **or** optional, whichever is the minority. Never both. If it depends on a mode, so does the mark.
- On submit: scroll to the first problem, focus it, and put the message beside it.
- Use `novalidate` if you show your own messages. Otherwise the browser's bubble appears first, in another style and
  sometimes another language.
- A condition that shows or hides an input cannot depend on that input's own value. The field disappears on the first
  keystroke.
- A field that commits on blur also commits on Enter, before the form is sent.
- Let people paste codes with spaces. Clean them afterwards.
- Inputs use 16 px text on phones, or iOS zooms in.
- A search-or-create field says how to create, and turns off browser autocomplete.

## Focus and keyboard

- Keep `:focus-visible`. If a background hides the ring, move it with `outline-offset`.
- Add `scroll-padding-top` so a sticky header does not cover the focused item.
- If an action removes the button that had focus, move focus to what replaced it, never to `<body>`.
- Overlays trap focus, close with Escape and give focus back.

## Screen readers

- Tables have a caption. Charts have a label and, if the point is not obvious, a one-line summary.
- `role="alert"` is only for errors that appear after an action.
- Live regions exist in the page before the message arrives.
- Icon buttons have an accessible name.

## Permissions

Do not offer an action the server will always reject for this person. Hide it or explain it.

## Motion

- Motion explains a change: where something came from, or what moved. 140–220 ms is enough.
- Respect `prefers-reduced-motion`.
- The skeleton shimmer is the only thing that moves forever.
