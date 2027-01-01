# Color and tokens

## Contrast

- Normal text needs 4.5:1. Large text, icons and control borders need 3:1. Check light **and** dark.
- A light brand color can be a fine fill and a bad text color. Keep two tokens: one for fills, one for text.
- White text on a bright fill may fail AA. If the brand insists on it, write the exception down and limit it to one
  place, such as the filled primary button.
- Badges use a strong tone over a soft one. Never the mid tone as text, and never white over the mid tone.
- Placeholder gray is for placeholders. Dates, counters and section titles use the secondary text token.
- Do not dim text with `opacity`. It breaks contrast without showing up in any token check.
- Color is never the only signal. States also carry text or an icon.

## Tokens

- Screens use tokens for color, radius, shadow, type and layers. Valid exceptions are colors that come from data
  (a product's color) and white paper in printed documents.
- No fallback values in `var()`. They hide missing tokens.
- If you need a value twice, add a token. If you need it once, check whether an existing one is close enough.

## Shadows and layers

- Never mix `none` into a list of shadows. The browser drops the **whole** declaration, and the border you drew with a
  shadow disappears. Use `0 0 0 0 transparent`.
- Name the layers (sticky, drawer, modal, popover, toast) and use the names. `z-index: 9999` starts an arms race.
- In dark mode shadows barely show. Separate surfaces with a border.

## Separation

Choose the lightest thing that works: space, then a 1 px divider, then a border, then a card. A page where everything
is a card has no hierarchy.
