# un-slop-ui

Two Agent Skills that help coding agents build product interfaces that do not look or behave like generic AI output.

Purple gradients are the visible half of the problem. The other half shows up after a minute of use: a disabled button
that explains nothing, a skeleton that flashes on every filter, another branch's data on screen, a total cut off at
360 px. These rules come from findings in a real production app.

| Skill | Use it to |
|---|---|
| [`un-slop-ui`](skills/un-slop-ui/SKILL.md) | Design and build screens, in any framework |
| [`un-slop-ui-review`](skills/un-slop-ui-review/SKILL.md) | Review a screen or PR, with evidence and severity |

## Install

```bash
npx skills add bluehat8/un-slop-ui
```

Or copy both folders from `skills/` into your agent's skills folder, such as `~/.claude/skills/`. Keep them side by
side: the review uses the rules and the checker of the first one.

Then work as usual (*"add a filter to the orders page"*) or ask for a review (*"is this screen ready?"*).

## The checker

A small script with no dependencies, for Node 18 or later. It reads Svelte, React, Vue, Astro, HTML and CSS files:

```bash
node skills/un-slop-ui/scripts/check-slop.mjs src/
```

| Rule | Level |
|---|---|
| `disabled-cta`: action disabled by validation | error |
| `shadow-none-in-list`: a shadow list the browser drops | error |
| `vague-button`: "OK", "Submit" | error |
| `focus-removed`, `literal-color`, `generic-loading` | review |
| `stock-gradient`, `gradient-text`, `emoji-icon` | review |

`review` means look at it, not that it is wrong. Use `--strict` to fail on those too, `--json` for tools, and a comment
with `un-slop-ignore <rule>` to accept one line. It only searches text, so it cannot tell you whether a screen is good.
That is what the review skill and your own eyes are for.

```bash
node --test skills/un-slop-ui/scripts/check-slop.test.mjs
```

## License

[MIT](LICENSE)
