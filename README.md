# Smooth Stream · 平滑输出

[English](README.en.md) · [npm](https://www.npmjs.com/package/dsh-plugin-smooth-stream)

[DSH](https://github.com/deepseek-ai/deepseek-harness) 的回复一段段显示。往上翻时暂停跟随，滚回底部继续。

*左侧为 DSH 默认效果，右侧为 Smooth Stream。*

![左侧是 DSH，右侧是 Smooth Stream](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/3b4f66e55905759b29ba1bd0b687e1edb9cc2862/assets/demo.gif)

## 安装

```bash
dsh plugin --profile web add dsh-plugin-smooth-stream
```

桌面版把 `web` 换成 `desktop`。安装后重启 DSH。

在 **设置 → Smooth Stream** 里预览 8 种动画。想早点看到第一段，就把 **分批大小** 调小。

| 淡入 Fade | 上升 Rise |
|---|---|
| ![fade](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/fade.gif) | ![rise](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/rise.gif) |
| **浮现 Dissolve** | **拂过 Wipe** |
| ![dissolve](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/dissolve.gif) | ![wipe](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/wipe.gif) |
| **聚焦 Focus** | **映亮 Glow** |
| ![focus](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/focus.gif) | ![glow](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/glow.gif) |
| **晕开 Iris** | **洇染 Soak** |
| ![iris](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/iris.gif) | ![soak](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/variants/soak.gif) |
