# dsh-plugin-smooth-stream

[简体中文](README.md) | English

[![npm](https://img.shields.io/npm/v/dsh-plugin-smooth-stream)](https://www.npmjs.com/package/dsh-plugin-smooth-stream)
[![CI](https://github.com/SpookySandwich/dsh-plugin-smooth-stream/actions/workflows/ci.yml/badge.svg)](https://github.com/SpookySandwich/dsh-plugin-smooth-stream/actions/workflows/ci.yml)
[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![dsh](https://img.shields.io/badge/dsh-0.2.3--alpha.3-4b8dff)](https://github.com/deepseek-ai/deepseek-harness)
[![deepseek1024](https://img.shields.io/badge/deepseek1024-listed-4b8dff)](https://deepseek1024.com/plugins/SpookySandwich/dsh-smooth-stream)
[![stars](https://img.shields.io/github/stars/SpookySandwich/dsh-plugin-smooth-stream?style=flat&label=stars)](https://github.com/SpookySandwich/dsh-plugin-smooth-stream/stargazers)

Replaces token-by-token streaming twitch with paragraph-batched, fading reveals. Scroll follows smoothly while streaming, and reasoning blocks show a live one-line summary.

**Left: native DSH rendering · Right: Smooth Stream** — same question, started together:

![comparison demo](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/demo.gif)

## Install

```bash
dsh plugin --profile web add dsh-plugin-smooth-stream
```

Takes effect in any open session. Settings live under Settings → **Smooth Stream**.

## What it changes

- **Paragraph-batched reveal** — body text no longer jitters in token by token; it accumulates and enters a paragraph at a time with a fade. Batch boundaries avoid unclosed code fences and tables, so half-rendered Markdown never appears.
- **Smooth scroll-follow** — while streaming, each new batch grows smoothly into view so the conversation glides toward the bottom without jumping on long replies. Scrolling up hands control back to you; returning to the bottom re-engages the follow.
- **Reasoning summary** — while thinking runs, the collapsed row live-scrolls its latest line, with soft fades instead of hard clipping at both edges. When a turn completes, a closing underline retracts — finished, not merely stopped.
- **Markdown & math** — body text renders through the host's own renderer: code highlighting, copy buttons, tables and KaTeX math look exactly like native output.

## Settings

The **Smooth Stream** section in the settings panel; changes apply live and persist:

| Setting | Default | Notes |
|---|---|---|
| Enable Smooth Stream | On | Off hands rendering back to the built-in view instantly — handy for comparing |
| Reveal animation | Fade | Fade / Rise / Dissolve / Wipe / Focus / Glow / Iris / Soak |
| Animation duration | 520 ms | Entrance duration (120–1200 ms) |
| Batch size | 500 chars | Text accumulated before a batch reveals; smaller feels more live, larger reads calmer |
| Smooth scroll-follow | On | The streaming-time scroll glide |

Includes a live preview and one-click reset. The settings UI follows DSH's display language.

## Reveal styles

Eight entrances, each tuned to its own rhythm; all recorded over the same reply for a direct comparison.

| Fade | Rise |
|---|---|
| ![fade](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/fade.gif) | ![rise](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/rise.gif) |
| **Dissolve** | **Wipe** |
| ![dissolve](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/dissolve.gif) | ![wipe](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/wipe.gif) |
| **Focus** | **Glow** |
| ![focus](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/focus.gif) | ![glow](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/glow.gif) |
| **Iris** | **Soak** |
| ![iris](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/iris.gif) | ![soak](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/soak.gif) |

## Compatibility

Unreleased: Support official DSH `0.2.3-alpha.3`, which requires Node.js `^24.22.3 || >=26.13.1`. Tables in replies now match native output: Smooth Stream's own table styles apply only to its fallback Markdown renderer, so tables rendered by the host no longer get extra margins or top-aligned cells, and wide tables (four or more columns) extend from the message column to the right edge of the conversation area as they do natively. Wipe, Iris and Soak no longer leave their clip or mask on a block once its entrance ends, so a wide table in a reply revealed in a single batch, or inside a list, is no longer cut off. Verified on the `0.2.3-alpha.3` web host that replies render through the host's React 19 Markdown renderer, including in subagent chats and the experimental side chat (`/side`). The experimental per-package `style` isolation works; `script` isolation is not supported.

Version `1.6.7`: Support official DSH `0.2.3-alpha.2`, which requires Node.js `^24.22.3 || >=26.13.1`.

Version `1.6.6`: Support official dsh `0.2.3-alpha.1` while retaining the existing compatibility range. Fix smooth scroll-follow losing the bottom with default settings on `0.2.2-rc.5` and `0.2.3-alpha.1` in `1.6.4` and `1.6.5`: instead of setting `scroll-behavior: smooth` on the host conversation scroller, `useGrowthGlide` eases the height of each newly revealed batch while streaming so native host follow stays locked to the bottom. Update `resolveSmoothFilePath` to match `0.2.3-alpha.1` session directory fallback order (live `workingDirectory` projection, session-list projections, then initial `cwd`) so file links and context menus target the active worktree directory. (Note: the published `@deepseek-ai/dsh@0.2.3-alpha.1` package on npm will not start until DeepSeek republishes `@deepseek-ai/cordis-plugin-loader` and `@deepseek-ai/cordis-plugin-include`.)

Version `1.6.4` / `1.6.5`: Explicitly admit official dsh `0.2.2-rc.4` and `0.2.2-rc.5`, retaining the existing compatibility range. Verified refusals after partial streaming on the rc.4 web host through its DeepSeek adapter with a local provider fixture: partial text and reasoning disappear, polling, animations, and scroll-follow stop, refused content stays absent after reload, reconnect, and restart, and the next reply streams normally. rc.5 only changes how the host picks its web search provider. Verified on the rc.5 web host that streamed replies and history appear once in the split reasoning and response seats, that the reasoning and image child slots, Quote, file links and reasoning translation keep working after a restart, and that in turns with a `web_search` result the host keeps its search card while Smooth Stream renders only the reasoning and answer.

Version `1.6.2`: Support official dsh `0.2.2-rc.3` (while retaining `0.2.0-rc.2`, `0.2.1-rc.2`, `0.2.1-rc.5`, and `0.2.2-rc.1` compatibility). Verified imported chat history rendering (including reasoning blocks, web results, stored images, unavailable file cards, and error-ended turns) on first open, across restarts, and during continued streaming sessions.

Version `1.6.1`: Restore the host `conversation.chat.reasoning.body` and `conversation.chat.message.images` child slots when Smooth Stream replaces the assistant node renderer, preserving reasoning translation controls and the native image gallery; allow expanding reasoning before the first summary line finishes.

Version `1.6.0`: Support official dsh `0.2.2-rc.1` (while retaining `0.2.0-rc.2`, `0.2.1-rc.2`, and `0.2.1-rc.5` compatibility). Bind `chatFileMentions.forClosing` in the replacement assistant node entry to preserve actionable closing-turn file mentions; restore native Quote and file context menu interactions by marking text interaction sources on settled assistant replies and expanded reasoning bodies, enabling Quote selection popovers to insert directly into the composer, and forwarding deferred file target resolution into the host context menu provider.

Version `1.5.0`: Support official dsh `0.2.1-rc.5` (while retaining `0.2.0-rc.2` and `0.2.1-rc.2` compatibility). Adapt reasoning display preparation for official rc.5 reasoning signatures: strip leading signature envelopes and trailing LF/CRLF from streaming summaries and history views, hide partial envelopes during streaming, and omit signature-only rows from display while leaving raw host block data intact. Fix CSS specificity overrides for `prefers-reduced-motion` so animation suppression and instant scroll behavior reliably apply across all reveal styles, wipe overlays, and container scroll.

Version `1.4.0`: Support official dsh `0.2.1-rc.2` (while retaining `0.2.0-rc.2` compatibility). Filter assistant blocks, interruption markers, and plain-text fallback by host `groupPart` (`reasoning` / `response`) seats so thinking and answer blocks do not duplicate across split seats; assistant images on `0.2.1-rc.2` fall back to plain `<img>` rendering without the native gallery/lightbox.

Version `1.3.0`: Load on official dsh `0.2.0-rc.2`. Rendering still registers on `conversation.chat.node` and `settings.section`.

Version `1.2.0`: Declare the current UI renderer service provider and the verified DSH release range. Existing rendering behavior passes the current host checks.

The declared host range is `>=0.2.0-rc.2 <0.3.0-0 || 0.2.1-rc.2 || 0.2.1-rc.5 || 0.2.2-rc.1 || 0.2.2-rc.3 || 0.2.2-rc.4 || 0.2.2-rc.5 || 0.2.3-alpha.1 || 0.2.3-alpha.2 || 0.2.3-alpha.3`; official dsh `0.2.0-rc.2`, `0.2.1-rc.2`, `0.2.1-rc.5`, `0.2.2-rc.1`, `0.2.2-rc.3`, `0.2.2-rc.4`, `0.2.2-rc.5`, `0.2.3-alpha.1`, `0.2.3-alpha.2`, and `0.2.3-alpha.3` satisfy it. Keep the previous plugin release on older DSH. [Validation record](.github/reviews/dsh-0.2.2-rc.1.md).

Download the `.tgz` archive from the [latest GitHub Release](https://github.com/SpookySandwich/dsh-plugin-smooth-stream/releases/latest), then run `dsh plugin --profile desktop add <path-to-downloaded-archive.tgz>` with the actual archive path.

The current compatibility target is DSH `0.2.3-alpha.3`. Run `npm ci`, `npm test`, and `npm run check:package` to verify the build and package. Restart DSH after updating.


- Uses the host client services, Markdown and image APIs; automated tests cover loading and component rendering.
- Expanded reasoning and image groups use the host's child slots, preserving reasoning translation controls and the native image gallery. The body provider controls expanded reasoning rendering, so Smooth Stream's batched fade-in applies only to its fallback on older hosts. The reasoning row is available before the first summary line finishes; it shows only the title and icon until summary text is available. Summary scrolling, fade-in and the closing underline are retained.
- This plugin owns the conversation view's assistant rendering (the `assistant-step` cell of `conversation.chat.node`) and is mutually exclusive with other plugins that take over the same rendering — with both installed, only one wins.
- Respects `prefers-reduced-motion`: with reduced motion enabled, all animation and smooth scrolling switch off.
- A rendering failure degrades to plain text for that message instead of breaking the conversation.

## License

[MIT](LICENSE)
