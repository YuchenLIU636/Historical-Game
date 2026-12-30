# Paper 系列選材記錄

下載日期為 2026-11-24，作者為 Oğuzhan Girgin。六包均採用 CC BY 4.0，允許商用並要求署名。每包原 LICENSE.txt 和 README.txt 留在解壓目錄內，LICENSES/colorosse-paper 另存原許可和來源網頁。精確署名及原 ZIP SHA-256 見 SOURCE_METADATA.json。

## 推薦用途

| 素材包 | 推薦原檔 | 用途 |
| --- | --- | --- |
| paper-dialogue-kit | dialogue-box, dialogue-thought, dialogue-whisper, bark-bubble, name-plate | 對話框、思考框、姓名牌 |
| paper-panel-ui-kit | panel-window, panel-inset, panel-tooltip, panel-header, button-default/hover/pressed/disabled | 通用紙面窗口、提示、三種尺寸按鈕的四種狀態 |
| paper-input-prompts | key-square, key-wide, key-pressed, key-arrow-* | WASD、空格及戰鬥按鍵指示，按鍵文字由遊戲自己疊加 |
| paper-hud-bars | bar-frame, bar-frame-slim, bar-fill-health, bar-fill-stamina, bar-segmented | 血量、體力、分段資源 |
| paper-modals | modal-info, plate-info, banner-info, button-row | 通知、確認視窗、操作提示 |
| paper-progression-kit | star-empty, star-half, star-full, level-badge, xp-bar-frame, xp-bar-fill | 結算星級、徽章、經驗條 |

已視覺檢查原始 dialogue-box@2x.png 和 panel-window@2x.png。米色紙面、圓角、簡潔平塗適合可愛角色，朱紅色用於按鈕和重點。這些是通用紙面元素，未包含專門中國傳統紋樣。

## 尺寸、透明度與九宮格

每種元件提供原 SVG 和 1x、2x、4x PNG，共 100 種圖形、400 個圖像檔。所有 PNG 成功解碼，所有 SVG 成功解析，六個 ZIP 的 CRC 均通過。

300 個 PNG 中 276 個實際含透明像素，24 個為完全不透明的平填或條狀元件。保留原檔，不改色、不轉換。逐檔尺寸和 alpha 範圍見 FILE_INSPECTION.json。

- panel-window 官方指定 1x 九宮格邊距 20 px，panel-inset 為 14 px。使用 2x／4x 時邊距也要等比調整。
- 標準 140×44 按鈕官方指定 22 px 邊角，主要作水平三切片拉伸，固定高度。小按鈕與圖標按鈕應各自量測。
- bar-frame 官方指定 8 px 端帽，填充條和外框分開使用。分段條需保持缺口節奏，避免整張任意拉伸。
- dialogue-box 的尾巴需保留在固定左下區域，切片線只能經過平坦部分。九宮格參數需要在實際 UI 尺寸驗證，沒有直接附帶 Phaser 配置。
- dialogue-shout、思考泡泡、圖標、星星及環形條應等比縮放。對話尾巴、雲狀邊和星形不可宣稱可任意九宮格拉伸。
- PNG 可作 Phaser 紋理直接載入。SVG 可由 Phaser 的 SVG 載入器按目標尺寸光柵化，縮放參數需整合時設定。本次僅收集。

## 分類注意

四種按鈕狀態與三倍 PNG 輸出尺寸都是獨立檔，但不代表新增互動功能。標準、小型和圖標按鈕共 12 個狀態圖。HUD bars 16 檔包含外框、填充及覆蓋層，不能算成 16 套完整進度條。Input prompts 16 種包含鍵盤、滑鼠及手把圖形。
