# Free Game UI 精选素材授权记录

下载日期为 2026-11-24。作者为 Yu-Rin-Chi Game Studio。

本次从五个官方分类页选择 30 个组件，保存其原始 SVG 以及素材页 JSON-LD 的 `thumbnailUrl` 指向的官方 512px PNG。共 60 个素材文件。PNG 是官网预先提供的版本，所有下载文件均保留原字节。

官网授权为 CC0 1.0 Universal，允许商业使用、修改和分发，署名无需强制提供。可选署名为 `UI assets by Yu-Rin-Chi Game Studio / Free Game UI Assets (CC0 1.0), https://freegameui.net/`。[官方授权说明](https://freegameui.net/license/) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)

`manifest.json` 记录每个组件的官方页面、SVG/PNG 下载地址、SHA-256、实际尺寸和透明度。`pages/` 保存 30 个素材页原始 HTML，五个 `*-category.html` 保存分类页，`license.html` 保存官方授权页。

## 组件数量

- 8 个面板，其中 5 个普通矩形面板可作为对话/通知容器，3 个含标题栏的完整面板可用于通知/战斗提示。
- 7 个按钮。
- 4 个进度条轨道，只有边框和空轨道，未来需由游戏绘制动态填充。
- 5 个装饰，包括 4 条可用作人物姓名牌的彩带及 1 个思考气泡。
- 6 个图标，包括弓箭、剑、盾、旗及两种星级/勋章图标。原文件为白色剪影，文件名含 golden/iron 也没有实际金色/铁色。

## 视觉选择

优先考虑 `panel_rect_parchment_03`、`panel_rect_parchment-aged_03`、`panel_rect_tinted-ivory_03` 与 `panel_header_parchment_03`。它们有柔和纸色和细边，适合暖色历史漫画。`btn_square_parchment_01` 与 `btn_square_paper-cut_01` 适合纸质操作元素。`panel_rect_jade-gold` 和 `panel_rect_teal-gold` 可作为更深的辅助面板。

红金及绿金按钮比较鲜艳光亮，应先在实际游戏背景上审查。白色图标适合置于深色按钮。四条彩带提供姓名牌/勋章装饰候选。

官网宣传 panels/buttons 为 9-slice ready，但没有随文件提供切片边距。部分元素包含渐变、纸纹或装饰，实际拉伸比例需要逐项验证，不能视为已经通过游戏内九宫格验收。SVG 可经 Phaser 的 SVG loader 按目标清晰度载入，PNG 可用原生 image loader 载入。

本次只收集和审查素材，尚未将其接入游戏 UI。
