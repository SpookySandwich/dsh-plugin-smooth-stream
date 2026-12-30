# Smooth Stream for DSH

[简体中文](README.md) · [npm](https://www.npmjs.com/package/dsh-plugin-smooth-stream)

Read [DSH](https://github.com/deepseek-ai/deepseek-harness) replies a paragraph at a time. Scroll up to pause automatic scrolling and back down to resume.

*DSH on the left, Smooth Stream on the right.*

![DSH on the left, Smooth Stream on the right](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/3b4f66e55905759b29ba1bd0b687e1edb9cc2862/assets/demo.gif)

## Install

```bash
dsh plugin --profile web add dsh-plugin-smooth-stream
```

For DSH Desktop, replace `web` with `desktop`. Restart DSH after installation.

Support for DSH `0.4.0-rc.1` was added after Smooth Stream `1.6.11`. DSH `0.4.1-alpha.1` and `0.4.0-rc.2` passed local acceptance tests on first launch and after restart. Compatibility was also verified on DSH `0.3.0-rc.5`, with a rendering and table smoke test on `0.2.0-rc.2`.

On DSH `0.4.0-rc.1`, quoting a completed reply or reasoning preserves Markdown formatting. Drag across a reasoning summary to select its text. File previews and downloads use the current session’s execution host.

Preview all eight animations in **Settings → Smooth Stream**. Lower **Batch size** to see the first paragraph sooner.

| Fade | Rise |
|---|---|
| ![fade](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/fade.gif) | ![rise](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/rise.gif) |
| **Dissolve** | **Wipe** |
| ![dissolve](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/dissolve.gif) | ![wipe](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/wipe.gif) |
| **Focus** | **Glow** |
| ![focus](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/focus.gif) | ![glow](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/glow.gif) |
| **Iris** | **Soak** |
| ![iris](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/iris.gif) | ![soak](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/soak.gif) |
