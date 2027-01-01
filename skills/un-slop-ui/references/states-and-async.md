# States and async

## First load and refresh

- A skeleton appears only on the first load, at the same height as the content it replaces.
- Refreshing, filtering or typing in a search keeps the current rows, dimmed if it takes long.
- Show the empty state only after the **current** query has finished. "No results" while the person is still typing
  is a lie.
- Each loading block has one `role="status"` that says what is loading, not a loose "Loading…".

## Empty

- Say why it is empty. "No products in this branch" and "Nothing matches your search" are different screens.
- With filters on, offer **Clear filters** and return focus to the search box.
- A chart or table where every value is zero is empty too. Do not draw a grid of zeros.
- If something is missing first (no branch, no permission), say that and link to where it gets fixed.

## Errors

- A resolved promise is not success. Check the error field of every result.
- Every failed read has a visible message and a retry. Never leave a skeleton forever, and never swallow the error
  because old data is on screen.
- Translate backend codes in one place. Nobody should read `http_500` or `network_error`.
- Each field shows its own error. A server conflict marks the field it belongs to, not its neighbor.

## Writes

- The button that started the action shows the verb ("Saving…"). It does not go gray.
- If the response is lost, the write may still have happened. Say it is unconfirmed and retry **with the same request
  id**, so it cannot run twice.
- After a write, or a write with a lost response, invalidate the cached reads it affects.
- Never use a cached value as the base version of an edit, or as the amount to charge.
- If saving will also change something the person did not touch, say so **before** they save.

## Stale data: A → B → A

This is the bug demos never show. Someone picks branch A, then B, then A again, and B's slow answer lands last.

- Give each read a key with everything that shapes it: account, branch, filters, period.
- Render data only when `resource.key === currentKey`. The same goes for titles and descriptions.
- For your own `await`, save the key before and compare it after. Drop the result if it changed.
- When the account changes, close drawers and reset drafts that belong to the old one.
- Selecting the item that is already active does nothing.

```ts
const key = `${accountId}|${branchId}|${period}`;
const result = await load(key);
if (key !== currentKey()) return; // a late answer for another selection
if (result.error) return showError(result.error);
show(result.data);
```

Test it by delaying B's response, not by clicking fast and hoping.

## Drafts and navigation

- Escape, clicking outside, Back or opening another item with unsaved changes asks first, exactly like **Cancel**.
- A link inside a half-finished flow opens in a new tab or warns.
- A queued confirm dialog must not appear on the next screen.
