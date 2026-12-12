# Smooth Stream · 平滑输出

[English](README.en.md) · [npm](https://www.npmjs.com/package/dsh-plugin-smooth-stream)

[DSH](https://github.com/deepseek-ai/deepseek-harness) 的回复一段段显示。往上翻时暂停跟随，滚回底部继续。

![左边是 DSH 默认效果，右边是 Smooth Stream](https://raw.githubusercontent.com/SpookySandwich/dsh-plugin-smooth-stream/main/assets/demo-zh.gif)

## 安装

```bash
dsh plugin --profile web add dsh-plugin-smooth-stream
```

桌面版把 `web` 换成 `desktop`。安装后重启 DSH。

在 **设置 → Smooth Stream** 里预览 8 种动画。想早点看到第一段，就把 **分批大小** 调小。
