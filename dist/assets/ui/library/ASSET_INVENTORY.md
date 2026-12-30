# UI 素材清單

整理日期為 2026-11-24。專案為 Phaser 3.90.0、JavaScript、Vite，遊戲畫布 1280 × 720。此清單記錄已取得的原素材、用途與技術檢查。

## 下載結果

| 來源 | 實際取得 | 原圖檔案數 | 授權 |
| --- | --- | ---: | --- |
| Colorosse Paper 系列 | 6 個原 ZIP，100 種圖形 | 100 SVG + 300 PNG | CC BY 4.0，需署名 |
| FreeGameUI | 精選 30 種圖形 | 30 SVG + 30 PNG | CC0 1.0 |
| Fantasy HUD Sampler | HTTP 403／瀏覽器服務不可用，待手動下載 | 0 | 作者自訂條款，禁止獨立再分發 |
| Kenney UI Pack | HTTP 403／瀏覽器服務不可用，待手動下載 | 0 | 官網標示 CC0，包內條款待取得 |
| Fantasy UI Kit Lite | HTTP 403／瀏覽器服務不可用，待手動下載 | 0 | 官網准許商用，完整條款待取得 |

實際合計 **130 種圖形、460 個原圖檔案**。多尺寸輸出不重複計為新圖形；按鈕的不同狀態屬獨立圖形。原 ZIP、許可證、來源網頁及檢查報告不計入圖像數量。

## 分類數量

| 主要用途 | 圖形數 | 含各尺寸／格式的原圖檔 |
| --- | ---: | ---: |
| 對話框 | 13 | 40 |
| 角色姓名牌 | 7 | 20 |
| 通知面板 | 15 | 54 |
| 按鈕 | 25 | 86 |
| HP／體力／EXP 條 | 26 | 96 |
| 戰鬥提示 | 14 | 56 |
| 鍵盤按鍵指示 | 7 | 28 |
| 圖標與裝飾 | 23 | 80 |

分類按主要用途歸入一組。通知面板的 15 項包含 3 個輸入框狀態和 1 個背景遮罩，計數代表相關圖形部件。對話底板包含可供對話使用的通用面板；姓名牌包含可用來承載名字的彩帶；條形元件包含外框、填充、分段覆蓋及環形資源元件，數量不等於完整可操作的血條套數。

## 畫風與優先選材

1. 優先採用 Colorosse Paper Dialogue Kit、Panel UI Kit、Input Prompts。三者的米白、暖棕和鏽紅色一致，形狀柔和，適合現有可愛角色及繁體文字。對話底板可選 `dialogue-box`，姓名牌可選 `name-plate`，通用框可選 `panel-window`，按鍵可選 `key-square`、`key-wide`。
2. 血量及資源元件可配 Paper HUD Bars 的 `bar-frame`、`bar-fill-health`、`bar-fill-stamina`。結算星級可配 Progression Kit 的 `star-empty`、`star-full`，原色為鏽紅與暖灰。
3. FreeGameUI 的 `panel_rect_parchment_03`、`panel_rect_parchment-aged_03`、`panel_rect_tinted-ivory_03` 搭配 `btn_square_parchment_01`、`btn_square_paper-cut_01` 可作第二組候選。`panel_rect_jade-gold` 與 `panel_rect_teal-gold` 可供玉綠／深青輔助色選擇。
4. FreeGameUI 所選六個圖標的實際原圖為白色剪影，名稱中的 golden、iron 不代表已上金色或金屬色。四個 Gauge 原檔只有外框與空軌道，未附動態填充邏輯。
5. 紅金按鈕飽和度較高，深色金邊條較厚重，宜先與畫面一起審核。已下載的紙面／彩帶是通用圖形，沒有專門的中國傳統紋樣。
6. Fantasy Lite 的像素風適合作參考；目前尚未取得檔案。Fantasy HUD 的材質也需在取得後評估。這兩包不列入本次已驗證候選。

[查看原素材縮圖總覽](ASSET_PREVIEW.png)。預覽圖為整理用縮圖，原 PNG／SVG 保留在各資料夾。

## 技術檢查與使用範圍

- 6 個 ZIP 完整性檢查通過，330 個 PNG 均成功解碼，130 個 SVG 均可解析。306 個 PNG 含透明像素，24 個平填元件完全不透明。
- 九宮格欄區分官方提供的邊距、官網類別聲明及待驗證候選。尚未進行遊戲內拉伸驗收，氣泡尾巴與裝飾不能任意拉伸。
- PNG 可直接作 Phaser 紋理。SVG 需要由 Phaser SVG Loader 按顯示尺寸光柵化，SVG 向量畫布本身無自動白底，實際填滿程度可參考同名官方 PNG。
- 本次完成檔案解析與素材預覽，遊戲介面整合留待後續確認。逐檔雜湊、實際透明度數據見 [FILE_MANIFEST.json](LICENSES/FILE_MANIFEST.json) 和 [RASTER_QA.json](LICENSES/RASTER_QA.json)。
- 授權、署名及需要手動下載的步驟見 [ASSET_CREDITS.md](LICENSES/ASSET_CREDITS.md)。

## 逐檔清單

檔名為相對本目錄的真實路徑。SVG 尺寸採檔案的 width／height 或 viewBox；PNG 尺寸及 alpha 為檔案解碼實測。

### 對話框

| 原檔相對路徑 | 格式 | 尺寸 | 透明度 | 對話用途 | 九宮格／縮放 | Phaser |
| --- | --- | --- | --- | --- | --- | --- |
| `colorosse-paper/paper-dialogue-kit/bark-bubble.svg` | SVG | 180 × 76 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 是；可作對話底板 | 候選；尾巴須固定，切片邊距未驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-dialogue-kit/dialogue-box.svg` | SVG | 320 × 120 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 是；可作對話底板 | 候選；尾巴須固定，切片邊距未驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-dialogue-kit/dialogue-shout.svg` | SVG | 320 × 106 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 是；可作對話底板 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-dialogue-kit/dialogue-thought.svg` | SVG | 320 × 120 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 是；可作對話底板 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-dialogue-kit/dialogue-whisper.svg` | SVG | 320 × 106 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 是；可作對話底板 | 候選；尾巴須固定，切片邊距未驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-dialogue-kit/png/bark-bubble@1x.png` | PNG | 180 × 76 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 候選；尾巴須固定，切片邊距未驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/bark-bubble@2x.png` | PNG | 360 × 152 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 候選；尾巴須固定，切片邊距未驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/bark-bubble@4x.png` | PNG | 720 × 304 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 候選；尾巴須固定，切片邊距未驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/dialogue-box@1x.png` | PNG | 320 × 120 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 候選；尾巴須固定，切片邊距未驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/dialogue-box@2x.png` | PNG | 640 × 240 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 候選；尾巴須固定，切片邊距未驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/dialogue-box@4x.png` | PNG | 1280 × 480 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 候選；尾巴須固定，切片邊距未驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/dialogue-shout@1x.png` | PNG | 320 × 106 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/dialogue-shout@2x.png` | PNG | 640 × 212 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/dialogue-shout@4x.png` | PNG | 1280 × 424 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/dialogue-thought@1x.png` | PNG | 320 × 120 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/dialogue-thought@2x.png` | PNG | 640 × 240 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/dialogue-thought@4x.png` | PNG | 1280 × 480 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/dialogue-whisper@1x.png` | PNG | 320 × 106 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 候選；尾巴須固定，切片邊距未驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/dialogue-whisper@2x.png` | PNG | 640 × 212 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 候選；尾巴須固定，切片邊距未驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/dialogue-whisper@4x.png` | PNG | 1280 × 424 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 候選；尾巴須固定，切片邊距未驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/panel-inset.svg` | SVG | 104 × 104 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 是；可作對話底板 | 是；1x 四邊 14px，2x/4x 倍乘 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/panel-window.svg` | SVG | 104 × 104 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 是；可作對話底板 | 是；1x 四邊 20px，2x/4x 倍乘 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/png/panel-inset@1x.png` | PNG | 104 × 104 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 是；1x 四邊 14px，2x/4x 倍乘 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/panel-inset@2x.png` | PNG | 208 × 208 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 是；1x 四邊 14px，2x/4x 倍乘 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/panel-inset@4x.png` | PNG | 416 × 416 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 是；1x 四邊 14px，2x/4x 倍乘 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/panel-window@1x.png` | PNG | 104 × 104 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 是；1x 四邊 20px，2x/4x 倍乘 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/panel-window@2x.png` | PNG | 208 × 208 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 是；1x 四邊 20px，2x/4x 倍乘 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/panel-window@4x.png` | PNG | 416 × 416 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 是；1x 四邊 20px，2x/4x 倍乘 | 可；原 PNG 可直接載入 |
| `freegameui/decorations/deco_bubble_cloud-bl_white-black_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 不建議；等比縮放 | 可；原 PNG 可直接載入 |
| `freegameui/decorations/deco_bubble_cloud-bl_white-black_01.svg` | SVG | 256 × 256 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 是；可作對話底板 | 不建議；等比縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/panels/panel_rect_jade-gold.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 官網類別標示可九宮格；切片邊距待量測 | 可；原 PNG 可直接載入 |
| `freegameui/panels/panel_rect_jade-gold.svg` | SVG | 256 × 256 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 是；可作對話底板 | 官網類別標示可九宮格；切片邊距待量測 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/panels/panel_rect_parchment-aged_03.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 官網類別標示可九宮格；切片邊距待量測 | 可；原 PNG 可直接載入 |
| `freegameui/panels/panel_rect_parchment-aged_03.svg` | SVG | 256 × 256 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 是；可作對話底板 | 官網類別標示可九宮格；切片邊距待量測 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/panels/panel_rect_parchment_03.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 官網類別標示可九宮格；切片邊距待量測 | 可；原 PNG 可直接載入 |
| `freegameui/panels/panel_rect_parchment_03.svg` | SVG | 256 × 256 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 是；可作對話底板 | 官網類別標示可九宮格；切片邊距待量測 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/panels/panel_rect_teal-gold.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 官網類別標示可九宮格；切片邊距待量測 | 可；原 PNG 可直接載入 |
| `freegameui/panels/panel_rect_teal-gold.svg` | SVG | 256 × 256 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 是；可作對話底板 | 官網類別標示可九宮格；切片邊距待量測 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/panels/panel_rect_tinted-ivory_03.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 是；可作對話底板 | 官網類別標示可九宮格；切片邊距待量測 | 可；原 PNG 可直接載入 |
| `freegameui/panels/panel_rect_tinted-ivory_03.svg` | SVG | 256 × 256 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 是；可作對話底板 | 官網類別標示可九宮格；切片邊距待量測 | 可；SVG Loader 按目標解析度光柵化 |

### 角色姓名牌

| 原檔相對路徑 | 格式 | 尺寸 | 透明度 | 對話用途 | 九宮格／縮放 | Phaser |
| --- | --- | --- | --- | --- | --- | --- |
| `colorosse-paper/paper-dialogue-kit/name-plate.svg` | SVG | 140 × 34 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 僅作姓名牌 | 候選；僅伸展平坦區域，邊距待驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-dialogue-kit/png/name-plate@1x.png` | PNG | 140 × 34 | 含透明像素，alpha 0–255 | 僅作姓名牌 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/name-plate@2x.png` | PNG | 280 × 68 | 含透明像素，alpha 0–255 | 僅作姓名牌 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/name-plate@4x.png` | PNG | 560 × 136 | 含透明像素，alpha 0–255 | 僅作姓名牌 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/chip.svg` | SVG | 73 × 27 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 僅作姓名牌 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/panel-header.svg` | SVG | 208 × 44 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 僅作姓名牌 | 候選；僅伸展平坦區域，邊距待驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/png/chip@1x.png` | PNG | 73 × 27 | 含透明像素，alpha 0–255 | 僅作姓名牌 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/chip@2x.png` | PNG | 146 × 54 | 含透明像素，alpha 0–255 | 僅作姓名牌 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/chip@4x.png` | PNG | 292 × 108 | 含透明像素，alpha 0–255 | 僅作姓名牌 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/panel-header@1x.png` | PNG | 208 × 44 | 含透明像素，alpha 0–255 | 僅作姓名牌 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/panel-header@2x.png` | PNG | 416 × 88 | 含透明像素，alpha 0–255 | 僅作姓名牌 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/panel-header@4x.png` | PNG | 832 × 176 | 含透明像素，alpha 0–255 | 僅作姓名牌 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `freegameui/decorations/deco_ribbon_banner-flat_red-gold_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 僅作姓名牌 | 不建議；等比縮放 | 可；原 PNG 可直接載入 |
| `freegameui/decorations/deco_ribbon_banner-flat_red-gold_01.svg` | SVG | 256 × 256 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 僅作姓名牌 | 不建議；等比縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/decorations/deco_ribbon_flag-tail_green-gold_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 僅作姓名牌 | 不建議；等比縮放 | 可；原 PNG 可直接載入 |
| `freegameui/decorations/deco_ribbon_flag-tail_green-gold_01.svg` | SVG | 256 × 256 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 僅作姓名牌 | 不建議；等比縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/decorations/deco_ribbon_forked-end_bronze-gold_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 僅作姓名牌 | 不建議；等比縮放 | 可；原 PNG 可直接載入 |
| `freegameui/decorations/deco_ribbon_forked-end_bronze-gold_01.svg` | SVG | 256 × 256 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 僅作姓名牌 | 不建議；等比縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/decorations/deco_ribbon_forked-end_burgundy-gold_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 僅作姓名牌 | 不建議；等比縮放 | 可；原 PNG 可直接載入 |
| `freegameui/decorations/deco_ribbon_forked-end_burgundy-gold_01.svg` | SVG | 256 × 256 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 僅作姓名牌 | 不建議；等比縮放 | 可；SVG Loader 按目標解析度光柵化 |

### 通知面板

| 原檔相對路徑 | 格式 | 尺寸 | 透明度 | 對話用途 | 九宮格／縮放 | Phaser |
| --- | --- | --- | --- | --- | --- | --- |
| `colorosse-paper/paper-dialogue-kit/png/tooltip@1x.png` | PNG | 180 × 62 | 含透明像素，alpha 0–255 | 否 | 候選；尾巴須固定，切片邊距未驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/tooltip@2x.png` | PNG | 360 × 124 | 含透明像素，alpha 0–255 | 否 | 候選；尾巴須固定，切片邊距未驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/tooltip@4x.png` | PNG | 720 × 248 | 含透明像素，alpha 0–255 | 否 | 候選；尾巴須固定，切片邊距未驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/tooltip.svg` | SVG | 180 × 62 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 候選；尾巴須固定，切片邊距未驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-modals/input-field-error.svg` | SVG | 280 × 42 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-modals/input-field-focused.svg` | SVG | 280 × 42 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-modals/input-field.svg` | SVG | 280 × 42 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-modals/modal-danger.svg` | SVG | 360 × 200 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-modals/modal-info.svg` | SVG | 360 × 200 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-modals/modal-scrim.svg` | SVG | 480 × 300 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-modals/modal-warn.svg` | SVG | 360 × 200 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-modals/plate-danger.svg` | SVG | 320 × 64 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-modals/plate-info.svg` | SVG | 320 × 64 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-modals/plate-warn.svg` | SVG | 320 × 64 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-modals/png/input-field-error@1x.png` | PNG | 280 × 42 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/input-field-error@2x.png` | PNG | 560 × 84 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/input-field-error@4x.png` | PNG | 1120 × 168 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/input-field-focused@1x.png` | PNG | 280 × 42 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/input-field-focused@2x.png` | PNG | 560 × 84 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/input-field-focused@4x.png` | PNG | 1120 × 168 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/input-field@1x.png` | PNG | 280 × 42 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/input-field@2x.png` | PNG | 560 × 84 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/input-field@4x.png` | PNG | 1120 × 168 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/modal-danger@1x.png` | PNG | 360 × 200 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/modal-danger@2x.png` | PNG | 720 × 400 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/modal-danger@4x.png` | PNG | 1440 × 800 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/modal-info@1x.png` | PNG | 360 × 200 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/modal-info@2x.png` | PNG | 720 × 400 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/modal-info@4x.png` | PNG | 1440 × 800 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/modal-scrim@1x.png` | PNG | 480 × 300 | 含透明像素，alpha 51–115 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/modal-scrim@2x.png` | PNG | 960 × 600 | 含透明像素，alpha 51–115 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/modal-scrim@4x.png` | PNG | 1920 × 1200 | 含透明像素，alpha 51–115 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/modal-warn@1x.png` | PNG | 360 × 200 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/modal-warn@2x.png` | PNG | 720 × 400 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/modal-warn@4x.png` | PNG | 1440 × 800 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/plate-danger@1x.png` | PNG | 320 × 64 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/plate-danger@2x.png` | PNG | 640 × 128 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/plate-danger@4x.png` | PNG | 1280 × 256 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/plate-info@1x.png` | PNG | 320 × 64 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/plate-info@2x.png` | PNG | 640 × 128 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/plate-info@4x.png` | PNG | 1280 × 256 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/plate-warn@1x.png` | PNG | 320 × 64 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/plate-warn@2x.png` | PNG | 640 × 128 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/plate-warn@4x.png` | PNG | 1280 × 256 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/panel-tooltip.svg` | SVG | 166 × 64 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 候選；尾巴須固定，切片邊距未驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/png/panel-tooltip@1x.png` | PNG | 166 × 64 | 含透明像素，alpha 0–255 | 否 | 候選；尾巴須固定，切片邊距未驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/panel-tooltip@2x.png` | PNG | 332 × 128 | 含透明像素，alpha 0–255 | 否 | 候選；尾巴須固定，切片邊距未驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/panel-tooltip@4x.png` | PNG | 664 × 256 | 含透明像素，alpha 0–255 | 否 | 候選；尾巴須固定，切片邊距未驗證 | 可；原 PNG 可直接載入 |
| `freegameui/panels/panel_header_jade-gold.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；原 PNG 可直接載入 |
| `freegameui/panels/panel_header_jade-gold.svg` | SVG | 256 × 256 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/panels/panel_header_parchment_03.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；原 PNG 可直接載入 |
| `freegameui/panels/panel_header_parchment_03.svg` | SVG | 256 × 256 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/panels/panel_header_red-gold_03.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；原 PNG 可直接載入 |
| `freegameui/panels/panel_header_red-gold_03.svg` | SVG | 256 × 256 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；SVG Loader 按目標解析度光柵化 |

### 按鈕

| 原檔相對路徑 | 格式 | 尺寸 | 透明度 | 對話用途 | 九宮格／縮放 | Phaser |
| --- | --- | --- | --- | --- | --- | --- |
| `colorosse-paper/paper-dialogue-kit/choice-idle.svg` | SVG | 300 × 40 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-dialogue-kit/choice-locked.svg` | SVG | 300 × 40 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-dialogue-kit/choice-selected.svg` | SVG | 300 × 40 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-dialogue-kit/choice-visited.svg` | SVG | 300 × 40 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-dialogue-kit/png/choice-idle@1x.png` | PNG | 300 × 40 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/choice-idle@2x.png` | PNG | 600 × 80 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/choice-idle@4x.png` | PNG | 1200 × 160 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/choice-locked@1x.png` | PNG | 300 × 40 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/choice-locked@2x.png` | PNG | 600 × 80 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/choice-locked@4x.png` | PNG | 1200 × 160 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/choice-selected@1x.png` | PNG | 300 × 40 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/choice-selected@2x.png` | PNG | 600 × 80 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/choice-selected@4x.png` | PNG | 1200 × 160 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/choice-visited@1x.png` | PNG | 300 × 40 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/choice-visited@2x.png` | PNG | 600 × 80 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/choice-visited@4x.png` | PNG | 1200 × 160 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/button-row.svg` | SVG | 360 × 56 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-modals/close-button.svg` | SVG | 36 × 36 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-modals/png/button-row@1x.png` | PNG | 360 × 56 | 完全不透明，alpha 255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/button-row@2x.png` | PNG | 720 × 112 | 完全不透明，alpha 255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/button-row@4x.png` | PNG | 1440 × 224 | 完全不透明，alpha 255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/close-button@1x.png` | PNG | 36 × 36 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/close-button@2x.png` | PNG | 72 × 72 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/close-button@4x.png` | PNG | 144 × 144 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/button-default.svg` | SVG | 140 × 44 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 水平三切片；1x 左右 22px，保持 44px 高 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/button-disabled.svg` | SVG | 140 × 44 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 水平三切片；1x 左右 22px，保持 44px 高 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/button-hover.svg` | SVG | 140 × 44 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 水平三切片；1x 左右 22px，保持 44px 高 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/button-icon-default.svg` | SVG | 44 × 44 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/button-icon-disabled.svg` | SVG | 44 × 44 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/button-icon-hover.svg` | SVG | 44 × 44 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/button-icon-pressed.svg` | SVG | 44 × 44 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/button-pressed.svg` | SVG | 140 × 44 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 水平三切片；1x 左右 22px，保持 44px 高 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/button-small-default.svg` | SVG | 81 × 32 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/button-small-disabled.svg` | SVG | 81 × 32 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/button-small-hover.svg` | SVG | 81 × 32 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/button-small-pressed.svg` | SVG | 81 × 32 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/png/button-default@1x.png` | PNG | 140 × 44 | 含透明像素，alpha 0–255 | 否 | 水平三切片；1x 左右 22px，保持 44px 高 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-default@2x.png` | PNG | 280 × 88 | 含透明像素，alpha 0–255 | 否 | 水平三切片；1x 左右 22px，保持 44px 高 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-default@4x.png` | PNG | 560 × 176 | 含透明像素，alpha 0–255 | 否 | 水平三切片；1x 左右 22px，保持 44px 高 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-disabled@1x.png` | PNG | 140 × 44 | 含透明像素，alpha 0–255 | 否 | 水平三切片；1x 左右 22px，保持 44px 高 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-disabled@2x.png` | PNG | 280 × 88 | 含透明像素，alpha 0–255 | 否 | 水平三切片；1x 左右 22px，保持 44px 高 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-disabled@4x.png` | PNG | 560 × 176 | 含透明像素，alpha 0–255 | 否 | 水平三切片；1x 左右 22px，保持 44px 高 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-hover@1x.png` | PNG | 140 × 44 | 含透明像素，alpha 0–255 | 否 | 水平三切片；1x 左右 22px，保持 44px 高 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-hover@2x.png` | PNG | 280 × 88 | 含透明像素，alpha 0–255 | 否 | 水平三切片；1x 左右 22px，保持 44px 高 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-hover@4x.png` | PNG | 560 × 176 | 含透明像素，alpha 0–255 | 否 | 水平三切片；1x 左右 22px，保持 44px 高 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-icon-default@1x.png` | PNG | 44 × 44 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-icon-default@2x.png` | PNG | 88 × 88 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-icon-default@4x.png` | PNG | 176 × 176 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-icon-disabled@1x.png` | PNG | 44 × 44 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-icon-disabled@2x.png` | PNG | 88 × 88 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-icon-disabled@4x.png` | PNG | 176 × 176 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-icon-hover@1x.png` | PNG | 44 × 44 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-icon-hover@2x.png` | PNG | 88 × 88 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-icon-hover@4x.png` | PNG | 176 × 176 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-icon-pressed@1x.png` | PNG | 44 × 44 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-icon-pressed@2x.png` | PNG | 88 × 88 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-icon-pressed@4x.png` | PNG | 176 × 176 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-pressed@1x.png` | PNG | 140 × 44 | 含透明像素，alpha 0–255 | 否 | 水平三切片；1x 左右 22px，保持 44px 高 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-pressed@2x.png` | PNG | 280 × 88 | 含透明像素，alpha 0–255 | 否 | 水平三切片；1x 左右 22px，保持 44px 高 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-pressed@4x.png` | PNG | 560 × 176 | 含透明像素，alpha 0–255 | 否 | 水平三切片；1x 左右 22px，保持 44px 高 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-small-default@1x.png` | PNG | 81 × 32 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-small-default@2x.png` | PNG | 162 × 64 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-small-default@4x.png` | PNG | 324 × 128 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-small-disabled@1x.png` | PNG | 81 × 32 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-small-disabled@2x.png` | PNG | 162 × 64 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-small-disabled@4x.png` | PNG | 324 × 128 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-small-hover@1x.png` | PNG | 81 × 32 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-small-hover@2x.png` | PNG | 162 × 64 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-small-hover@4x.png` | PNG | 324 × 128 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-small-pressed@1x.png` | PNG | 81 × 32 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-small-pressed@2x.png` | PNG | 162 × 64 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/button-small-pressed@4x.png` | PNG | 324 × 128 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `freegameui/buttons/btn_capsule_pastel-peach_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；原 PNG 可直接載入 |
| `freegameui/buttons/btn_capsule_pastel-peach_01.svg` | SVG | 128 × 128 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/buttons/btn_square_green-gold_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；原 PNG 可直接載入 |
| `freegameui/buttons/btn_square_green-gold_01.svg` | SVG | 128 × 128 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/buttons/btn_square_paper-cut_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；原 PNG 可直接載入 |
| `freegameui/buttons/btn_square_paper-cut_01.svg` | SVG | 128 × 128 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/buttons/btn_square_parchment_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；原 PNG 可直接載入 |
| `freegameui/buttons/btn_square_parchment_01.svg` | SVG | 128 × 128 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/buttons/btn_square_red-gold_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；原 PNG 可直接載入 |
| `freegameui/buttons/btn_square_red-gold_01.svg` | SVG | 128 × 128 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/buttons/btn_square_teal-gold.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；原 PNG 可直接載入 |
| `freegameui/buttons/btn_square_teal-gold.svg` | SVG | 128 × 128 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/buttons/btn_square_wooden-plank_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；原 PNG 可直接載入 |
| `freegameui/buttons/btn_square_wooden-plank_01.svg` | SVG | 128 × 128 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 官網類別標示可九宮格；切片邊距待量測 | 可；SVG Loader 按目標解析度光柵化 |

### HP／體力／EXP 條

| 原檔相對路徑 | 格式 | 尺寸 | 透明度 | 對話用途 | 九宮格／縮放 | Phaser |
| --- | --- | --- | --- | --- | --- | --- |
| `colorosse-paper/paper-dialogue-kit/choice-timer.svg` | SVG | 300 × 10 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-dialogue-kit/png/choice-timer@1x.png` | PNG | 300 × 10 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/choice-timer@2x.png` | PNG | 600 × 20 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/choice-timer@4x.png` | PNG | 1200 × 40 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/bar-fill-ghost.svg` | SVG | 152 × 16 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-hud-bars/bar-fill-health.svg` | SVG | 152 × 16 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-hud-bars/bar-fill-mana.svg` | SVG | 152 × 16 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-hud-bars/bar-fill-shield.svg` | SVG | 152 × 16 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-hud-bars/bar-fill-slim-health.svg` | SVG | 152 × 8 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-hud-bars/bar-fill-slim-mana.svg` | SVG | 152 × 8 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-hud-bars/bar-fill-slim-stamina.svg` | SVG | 152 × 8 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-hud-bars/bar-fill-stamina.svg` | SVG | 152 × 16 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-hud-bars/bar-fill-vertical-health.svg` | SVG | 16 × 114 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-hud-bars/bar-fill-vertical-mana.svg` | SVG | 16 × 114 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-hud-bars/bar-fill-vertical-stamina.svg` | SVG | 16 × 114 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-hud-bars/bar-frame-slim.svg` | SVG | 160 × 12 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 原說明 1x 端帽 8px；依方向切片，整合時核驗 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-hud-bars/bar-frame-vertical.svg` | SVG | 24 × 120 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 原說明 1x 端帽 8px；依方向切片，整合時核驗 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-hud-bars/bar-frame.svg` | SVG | 160 × 24 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 原說明 1x 端帽 8px；依方向切片，整合時核驗 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-hud-bars/bar-segmented-slim.svg` | SVG | 160 × 12 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-hud-bars/bar-segmented.svg` | SVG | 160 × 24 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-ghost@1x.png` | PNG | 152 × 16 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-ghost@2x.png` | PNG | 304 × 32 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-ghost@4x.png` | PNG | 608 × 64 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-health@1x.png` | PNG | 152 × 16 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-health@2x.png` | PNG | 304 × 32 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-health@4x.png` | PNG | 608 × 64 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-mana@1x.png` | PNG | 152 × 16 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-mana@2x.png` | PNG | 304 × 32 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-mana@4x.png` | PNG | 608 × 64 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-shield@1x.png` | PNG | 152 × 16 | 完全不透明，alpha 255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-shield@2x.png` | PNG | 304 × 32 | 完全不透明，alpha 255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-shield@4x.png` | PNG | 608 × 64 | 完全不透明，alpha 255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-slim-health@1x.png` | PNG | 152 × 8 | 含透明像素，alpha 28–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-slim-health@2x.png` | PNG | 304 × 16 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-slim-health@4x.png` | PNG | 608 × 32 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-slim-mana@1x.png` | PNG | 152 × 8 | 含透明像素，alpha 28–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-slim-mana@2x.png` | PNG | 304 × 16 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-slim-mana@4x.png` | PNG | 608 × 32 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-slim-stamina@1x.png` | PNG | 152 × 8 | 含透明像素，alpha 28–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-slim-stamina@2x.png` | PNG | 304 × 16 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-slim-stamina@4x.png` | PNG | 608 × 32 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-stamina@1x.png` | PNG | 152 × 16 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-stamina@2x.png` | PNG | 304 × 32 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-stamina@4x.png` | PNG | 608 × 64 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-vertical-health@1x.png` | PNG | 16 × 114 | 完全不透明，alpha 255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-vertical-health@2x.png` | PNG | 32 × 228 | 完全不透明，alpha 255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-vertical-health@4x.png` | PNG | 64 × 456 | 完全不透明，alpha 255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-vertical-mana@1x.png` | PNG | 16 × 114 | 完全不透明，alpha 255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-vertical-mana@2x.png` | PNG | 32 × 228 | 完全不透明，alpha 255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-vertical-mana@4x.png` | PNG | 64 × 456 | 完全不透明，alpha 255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-vertical-stamina@1x.png` | PNG | 16 × 114 | 完全不透明，alpha 255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-vertical-stamina@2x.png` | PNG | 32 × 228 | 完全不透明，alpha 255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-fill-vertical-stamina@4x.png` | PNG | 64 × 456 | 完全不透明，alpha 255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-frame-slim@1x.png` | PNG | 160 × 12 | 含透明像素，alpha 0–255 | 否 | 原說明 1x 端帽 8px；依方向切片，整合時核驗 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-frame-slim@2x.png` | PNG | 320 × 24 | 含透明像素，alpha 0–255 | 否 | 原說明 1x 端帽 8px；依方向切片，整合時核驗 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-frame-slim@4x.png` | PNG | 640 × 48 | 含透明像素，alpha 0–255 | 否 | 原說明 1x 端帽 8px；依方向切片，整合時核驗 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-frame-vertical@1x.png` | PNG | 24 × 120 | 含透明像素，alpha 0–255 | 否 | 原說明 1x 端帽 8px；依方向切片，整合時核驗 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-frame-vertical@2x.png` | PNG | 48 × 240 | 含透明像素，alpha 0–255 | 否 | 原說明 1x 端帽 8px；依方向切片，整合時核驗 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-frame-vertical@4x.png` | PNG | 96 × 480 | 含透明像素，alpha 0–255 | 否 | 原說明 1x 端帽 8px；依方向切片，整合時核驗 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-frame@1x.png` | PNG | 160 × 24 | 含透明像素，alpha 0–255 | 否 | 原說明 1x 端帽 8px；依方向切片，整合時核驗 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-frame@2x.png` | PNG | 320 × 48 | 含透明像素，alpha 0–255 | 否 | 原說明 1x 端帽 8px；依方向切片，整合時核驗 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-frame@4x.png` | PNG | 640 × 96 | 含透明像素，alpha 0–255 | 否 | 原說明 1x 端帽 8px；依方向切片，整合時核驗 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-segmented-slim@1x.png` | PNG | 160 × 12 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-segmented-slim@2x.png` | PNG | 320 × 24 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-segmented-slim@4x.png` | PNG | 640 × 48 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-segmented@1x.png` | PNG | 160 × 24 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-segmented@2x.png` | PNG | 320 × 48 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-hud-bars/png/bar-segmented@4x.png` | PNG | 640 × 96 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/ring-fill-cooldown@1x.png` | PNG | 64 × 64 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/ring-fill-cooldown@2x.png` | PNG | 128 × 128 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/ring-fill-cooldown@4x.png` | PNG | 256 × 256 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/ring-fill-xp@1x.png` | PNG | 64 × 64 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/ring-fill-xp@2x.png` | PNG | 128 × 128 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/ring-fill-xp@4x.png` | PNG | 256 × 256 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/ring-track@1x.png` | PNG | 64 × 64 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/ring-track@2x.png` | PNG | 128 × 128 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/ring-track@4x.png` | PNG | 256 × 256 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/xp-bar-fill@1x.png` | PNG | 320 × 18 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/xp-bar-fill@2x.png` | PNG | 640 × 36 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/xp-bar-fill@4x.png` | PNG | 1280 × 72 | 含透明像素，alpha 0–255 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/xp-bar-frame@1x.png` | PNG | 320 × 18 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/xp-bar-frame@2x.png` | PNG | 640 × 36 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/xp-bar-frame@4x.png` | PNG | 1280 × 72 | 含透明像素，alpha 0–255 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/ring-fill-cooldown.svg` | SVG | 64 × 64 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/ring-fill-xp.svg` | SVG | 64 × 64 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/ring-track.svg` | SVG | 64 × 64 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/xp-bar-fill.svg` | SVG | 320 × 18 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 用裁切／遮罩顯示填充；無需九宮格 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/xp-bar-frame.svg` | SVG | 320 × 18 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 候選；僅伸展平坦區域，邊距待驗證 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/gauges/gauge_bar-square_dark-gold_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 僅空軌道；端帽邊距待量測，固定高水平拉伸 | 可；原 PNG 可直接載入 |
| `freegameui/gauges/gauge_bar-square_dark-gold_01.svg` | SVG | 256 × 256 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 僅空軌道；端帽邊距待量測，固定高水平拉伸 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/gauges/gauge_bar_dark-gold_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 僅空軌道；端帽邊距待量測，固定高水平拉伸 | 可；原 PNG 可直接載入 |
| `freegameui/gauges/gauge_bar_dark-gold_01.svg` | SVG | 256 × 256 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 僅空軌道；端帽邊距待量測，固定高水平拉伸 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/gauges/gauge_bar_dark-gold_02.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 僅空軌道；端帽邊距待量測，固定高水平拉伸 | 可；原 PNG 可直接載入 |
| `freegameui/gauges/gauge_bar_dark-gold_02.svg` | SVG | 256 × 256 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 僅空軌道；端帽邊距待量測，固定高水平拉伸 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/gauges/gauge_bar_dark-gold_03.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 僅空軌道；端帽邊距待量測，固定高水平拉伸 | 可；原 PNG 可直接載入 |
| `freegameui/gauges/gauge_bar_dark-gold_03.svg` | SVG | 256 × 256 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 僅空軌道；端帽邊距待量測，固定高水平拉伸 | 可；SVG Loader 按目標解析度光柵化 |

### 戰鬥提示

| 原檔相對路徑 | 格式 | 尺寸 | 透明度 | 對話用途 | 九宮格／縮放 | Phaser |
| --- | --- | --- | --- | --- | --- | --- |
| `colorosse-paper/paper-dialogue-kit/continue-bright.svg` | SVG | 24 × 24 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-dialogue-kit/continue-dim.svg` | SVG | 24 × 24 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-dialogue-kit/png/continue-bright@1x.png` | PNG | 24 × 24 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/continue-bright@2x.png` | PNG | 48 × 48 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/continue-bright@4x.png` | PNG | 96 × 96 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/continue-dim@1x.png` | PNG | 24 × 24 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/continue-dim@2x.png` | PNG | 48 × 48 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/continue-dim@4x.png` | PNG | 96 × 96 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/mouse-left.svg` | SVG | 34 × 48 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-input-prompts/mouse-right.svg` | SVG | 34 × 48 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-input-prompts/mouse-wheel.svg` | SVG | 34 × 48 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-input-prompts/pad-a.svg` | SVG | 44 × 44 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-input-prompts/pad-b.svg` | SVG | 44 × 44 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-input-prompts/pad-shoulder.svg` | SVG | 62 × 34 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-input-prompts/pad-trigger.svg` | SVG | 62 × 34 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-input-prompts/pad-x.svg` | SVG | 44 × 44 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-input-prompts/pad-y.svg` | SVG | 44 × 44 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-input-prompts/png/mouse-left@1x.png` | PNG | 34 × 48 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/mouse-left@2x.png` | PNG | 68 × 96 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/mouse-left@4x.png` | PNG | 136 × 192 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/mouse-right@1x.png` | PNG | 34 × 48 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/mouse-right@2x.png` | PNG | 68 × 96 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/mouse-right@4x.png` | PNG | 136 × 192 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/mouse-wheel@1x.png` | PNG | 34 × 48 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/mouse-wheel@2x.png` | PNG | 68 × 96 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/mouse-wheel@4x.png` | PNG | 136 × 192 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-a@1x.png` | PNG | 44 × 44 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-a@2x.png` | PNG | 88 × 88 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-a@4x.png` | PNG | 176 × 176 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-b@1x.png` | PNG | 44 × 44 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-b@2x.png` | PNG | 88 × 88 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-b@4x.png` | PNG | 176 × 176 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-shoulder@1x.png` | PNG | 62 × 34 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-shoulder@2x.png` | PNG | 124 × 68 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-shoulder@4x.png` | PNG | 248 × 136 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-trigger@1x.png` | PNG | 62 × 34 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-trigger@2x.png` | PNG | 124 × 68 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-trigger@4x.png` | PNG | 248 × 136 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-x@1x.png` | PNG | 44 × 44 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-x@2x.png` | PNG | 88 × 88 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-x@4x.png` | PNG | 176 × 176 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-y@1x.png` | PNG | 44 × 44 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-y@2x.png` | PNG | 88 × 88 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/pad-y@4x.png` | PNG | 176 × 176 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/banner-danger.svg` | SVG | 480 × 48 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-modals/banner-info.svg` | SVG | 480 × 48 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-modals/banner-warn.svg` | SVG | 480 × 48 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-modals/png/banner-danger@1x.png` | PNG | 480 × 48 | 完全不透明，alpha 255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/banner-danger@2x.png` | PNG | 960 × 96 | 完全不透明，alpha 255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/banner-danger@4x.png` | PNG | 1920 × 192 | 完全不透明，alpha 255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/banner-info@1x.png` | PNG | 480 × 48 | 完全不透明，alpha 255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/banner-info@2x.png` | PNG | 960 × 96 | 完全不透明，alpha 255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/banner-info@4x.png` | PNG | 1920 × 192 | 完全不透明，alpha 255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/banner-warn@1x.png` | PNG | 480 × 48 | 完全不透明，alpha 255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/banner-warn@2x.png` | PNG | 960 × 96 | 完全不透明，alpha 255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-modals/png/banner-warn@4x.png` | PNG | 1920 × 192 | 完全不透明，alpha 255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |

### 鍵盤按鍵指示

| 原檔相對路徑 | 格式 | 尺寸 | 透明度 | 對話用途 | 九宮格／縮放 | Phaser |
| --- | --- | --- | --- | --- | --- | --- |
| `colorosse-paper/paper-input-prompts/key-arrow-down.svg` | SVG | 40 × 40 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-input-prompts/key-arrow-left.svg` | SVG | 40 × 40 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-input-prompts/key-arrow-right.svg` | SVG | 40 × 40 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-input-prompts/key-arrow-up.svg` | SVG | 40 × 40 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-input-prompts/key-pressed.svg` | SVG | 40 × 40 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-input-prompts/key-square.svg` | SVG | 40 × 40 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-input-prompts/key-wide.svg` | SVG | 88 × 40 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-input-prompts/png/key-arrow-down@1x.png` | PNG | 40 × 40 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-arrow-down@2x.png` | PNG | 80 × 80 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-arrow-down@4x.png` | PNG | 160 × 160 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-arrow-left@1x.png` | PNG | 40 × 40 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-arrow-left@2x.png` | PNG | 80 × 80 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-arrow-left@4x.png` | PNG | 160 × 160 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-arrow-right@1x.png` | PNG | 40 × 40 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-arrow-right@2x.png` | PNG | 80 × 80 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-arrow-right@4x.png` | PNG | 160 × 160 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-arrow-up@1x.png` | PNG | 40 × 40 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-arrow-up@2x.png` | PNG | 80 × 80 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-arrow-up@4x.png` | PNG | 160 × 160 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-pressed@1x.png` | PNG | 40 × 40 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-pressed@2x.png` | PNG | 80 × 80 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-pressed@4x.png` | PNG | 160 × 160 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-square@1x.png` | PNG | 40 × 40 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-square@2x.png` | PNG | 80 × 80 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-square@4x.png` | PNG | 160 × 160 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-wide@1x.png` | PNG | 88 × 40 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-wide@2x.png` | PNG | 176 × 80 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-input-prompts/png/key-wide@4x.png` | PNG | 352 × 160 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |

### 圖標與裝飾

| 原檔相對路徑 | 格式 | 尺寸 | 透明度 | 對話用途 | 九宮格／縮放 | Phaser |
| --- | --- | --- | --- | --- | --- | --- |
| `colorosse-paper/paper-dialogue-kit/png/portrait-frame@1x.png` | PNG | 96 × 96 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/portrait-frame@2x.png` | PNG | 192 × 192 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/png/portrait-frame@4x.png` | PNG | 384 × 384 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-dialogue-kit/portrait-frame.svg` | SVG | 96 × 96 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/divider.svg` | SVG | 208 × 10 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-panel-ui-kit/png/divider@1x.png` | PNG | 208 × 10 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/divider@2x.png` | PNG | 416 × 20 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-panel-ui-kit/png/divider@4x.png` | PNG | 832 × 40 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/level-badge.svg` | SVG | 48 × 48 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/link-branch.svg` | SVG | 64 × 64 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/link-elbow-active.svg` | SVG | 64 × 64 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/link-elbow.svg` | SVG | 64 × 64 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/link-straight-active.svg` | SVG | 64 × 64 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/link-straight.svg` | SVG | 64 × 64 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/mastery-locked.svg` | SVG | 72 × 72 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/mastery-unlocked.svg` | SVG | 72 × 72 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/png/level-badge@1x.png` | PNG | 48 × 48 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/level-badge@2x.png` | PNG | 96 × 96 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/level-badge@4x.png` | PNG | 192 × 192 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/link-branch@1x.png` | PNG | 64 × 64 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/link-branch@2x.png` | PNG | 128 × 128 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/link-branch@4x.png` | PNG | 256 × 256 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/link-elbow-active@1x.png` | PNG | 64 × 64 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/link-elbow-active@2x.png` | PNG | 128 × 128 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/link-elbow-active@4x.png` | PNG | 256 × 256 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/link-elbow@1x.png` | PNG | 64 × 64 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/link-elbow@2x.png` | PNG | 128 × 128 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/link-elbow@4x.png` | PNG | 256 × 256 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/link-straight-active@1x.png` | PNG | 64 × 64 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/link-straight-active@2x.png` | PNG | 128 × 128 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/link-straight-active@4x.png` | PNG | 256 × 256 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/link-straight@1x.png` | PNG | 64 × 64 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/link-straight@2x.png` | PNG | 128 × 128 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/link-straight@4x.png` | PNG | 256 × 256 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/mastery-locked@1x.png` | PNG | 72 × 72 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/mastery-locked@2x.png` | PNG | 144 × 144 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/mastery-locked@4x.png` | PNG | 288 × 288 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/mastery-unlocked@1x.png` | PNG | 72 × 72 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/mastery-unlocked@2x.png` | PNG | 144 × 144 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/mastery-unlocked@4x.png` | PNG | 288 × 288 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/skill-available@1x.png` | PNG | 64 × 64 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/skill-available@2x.png` | PNG | 128 × 128 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/skill-available@4x.png` | PNG | 256 × 256 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/skill-locked@1x.png` | PNG | 64 × 64 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/skill-locked@2x.png` | PNG | 128 × 128 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/skill-locked@4x.png` | PNG | 256 × 256 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/skill-maxed@1x.png` | PNG | 64 × 64 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/skill-maxed@2x.png` | PNG | 128 × 128 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/skill-maxed@4x.png` | PNG | 256 × 256 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/skill-unlocked@1x.png` | PNG | 64 × 64 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/skill-unlocked@2x.png` | PNG | 128 × 128 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/skill-unlocked@4x.png` | PNG | 256 × 256 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/star-empty@1x.png` | PNG | 36 × 36 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/star-empty@2x.png` | PNG | 72 × 72 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/star-empty@4x.png` | PNG | 144 × 144 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/star-full@1x.png` | PNG | 36 × 36 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/star-full@2x.png` | PNG | 72 × 72 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/star-full@4x.png` | PNG | 144 × 144 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/star-half@1x.png` | PNG | 36 × 36 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/star-half@2x.png` | PNG | 72 × 72 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/png/star-half@4x.png` | PNG | 144 × 144 | 含透明像素，alpha 0–255 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；原 PNG 可直接載入 |
| `colorosse-paper/paper-progression-kit/skill-available.svg` | SVG | 64 × 64 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/skill-locked.svg` | SVG | 64 × 64 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/skill-maxed.svg` | SVG | 64 × 64 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/skill-unlocked.svg` | SVG | 64 × 64 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/star-empty.svg` | SVG | 36 × 36 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/star-full.svg` | SVG | 36 × 36 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `colorosse-paper/paper-progression-kit/star-half.svg` | SVG | 36 × 36 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議任意九宮格；等比或按用途縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/icons/ic_achievement_rank-gold-star_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 不建議；等比縮放 | 可；原 PNG 可直接載入 |
| `freegameui/icons/ic_achievement_rank-gold-star_01.svg` | SVG | 128 × 128 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議；等比縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/icons/ic_achievement_three-star-clear_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 不建議；等比縮放 | 可；原 PNG 可直接載入 |
| `freegameui/icons/ic_achievement_three-star-clear_01.svg` | SVG | 128 × 128 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議；等比縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/icons/ic_item_bow-ornate-golden_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 不建議；等比縮放 | 可；原 PNG 可直接載入 |
| `freegameui/icons/ic_item_bow-ornate-golden_01.svg` | SVG | 128 × 128 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議；等比縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/icons/ic_item_shield_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 不建議；等比縮放 | 可；原 PNG 可直接載入 |
| `freegameui/icons/ic_item_shield_01.svg` | SVG | 128 × 128 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議；等比縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/icons/ic_item_sword-iron_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 不建議；等比縮放 | 可；原 PNG 可直接載入 |
| `freegameui/icons/ic_item_sword-iron_01.svg` | SVG | 128 × 128 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議；等比縮放 | 可；SVG Loader 按目標解析度光柵化 |
| `freegameui/icons/ic_system_flag_01.png` | PNG | 512 × 512 | 含透明像素，alpha 0–255 | 否 | 不建議；等比縮放 | 可；原 PNG 可直接載入 |
| `freegameui/icons/ic_system_flag_01.svg` | SVG | 128 × 128 | 向量畫布；以同名 PNG 的 alpha 實測為準 | 否 | 不建議；等比縮放 | 可；SVG Loader 按目標解析度光柵化 |

