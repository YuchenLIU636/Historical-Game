# 雁門・非對話文字框試樣

這是獨立的視覺審閱頁。以目前遊戲的實際畫面、文字內容與 UI 座標為底稿，將非對話文字框換成參考圖方向的暖色疊層紙面，供決定風格。遊戲的 `src/`、主入口、劇情、人物、素材與開發者 Section 系統沒有接入此試樣。

## 開啟

專案終端執行 `npm run dev`，開啟：

- [本地開發展示](http://127.0.0.1:5173/parchment-demo/index.html)
- [正式建置後的同一展示](http://127.0.0.1:4173/parchment-demo/index.html)（先 `npm run build`，再 `npm run preview`）

4173 的靜態伺服器需要完整的 `index.html` 路徑。原遊戲仍使用原來的 `/` 網址；本展示無需更改玩家版或開發者版的入口。

## 如何審閱

1. 左側依劇情選擇畫面，或使用畫面下方的左右箭頭。
2. 「紙框試樣」查看新紙面，「原版對照」查看同一個原始畫面。
3. 勾選「顯示原尺寸」，查看各框以遊戲像素計算的尺寸。
4. 畫面中的文字按鈕提供懸停與按下回饋。有下一個對應展示時會跳至該試樣，沒有時僅回報點選，不啟動遊戲劇情。
5. 每個畫面下方列出原程式檔案、寬高與左上角座標。URL 的 hash 可直接分享某個展示狀態。

## 覆蓋範圍

| 畫面 | 換皮範圍 | 原始程式 |
|---|---|---|
| 長安招兵 | 兩行文字共同的框、是／否兩個按鈕 | `src/scenes/RecruitmentScene.js` |
| 歷史背景介紹 | 旁白框、進入關卡按鈕 | `src/scenes/OpeningWar.js` |
| 第一關標題 | 原本 700 × 180 的描邊框 | `src/scenes/Level1.js` |
| 雁門城牆 | 底部旁白框 | `src/scenes/YanmenWall.js` |
| 皇帝求援 | 帶 Sui 人像的出征按鈕 | `src/scenes/wallRescuePrompt.js` |
| 軍營目標 | 目標點位提示框 | `src/scenes/CampOutIntro.js` |
| 軍營進帳 | 按空格進帳按鈕 | `src/scenes/CampOutIntro.js` |
| 軍帳引導 | 左下角前往雲定興的提示框 | `src/scenes/CampInScene.js` |
| 軍帳獻策 | 中央獻策按鈕 | `src/scenes/CampInScene.js` |
| 戰鬥一開篇 | 開始戰鬥按鈕 | `src/scenes/battlePursuitPrompt.js`、`battleHudElements.js` |
| 戰鬥一躲避 | 頂部操作／倒數／生命資訊框 | `src/scenes/BattleDodgeHud.js` |
| 選擇武器 | 反擊提示文字（無外框）、弓箭選擇小框 | `src/scenes/BattleCounterHud.js` |
| 弓箭反擊 | 頂部操作／倒數／箭數／蓄力資訊框 | `src/scenes/BattleCounterHud.js` |
| 援軍集結 | 配合援軍出擊按鈕 | `src/scenes/Battle1.js`、`battleHudElements.js` |
| 隨援軍出擊 | 頂部移動／近戰／生命資訊框 | `src/scenes/BattleSortieHud.js` |

HUD 的鍵帽保留現有大小及鍵盤辨識方式。血條、箭數與蓄力軌道仍保留原結構；這次關注其後方的文字資訊框。

人物說話、營外「......」、雲定興「？？？」、獻策講述及突厥士兵對話屬於對話部分，均不換皮。`ResultsScene` 的結算為裸文字與星星，沒有原文字框，因此沒有額外創造紙框。

## 紙面來源

參考：使用者提供的 `cozy_panel_parchment_detail_plain__1155x1263.png` 截圖。

本地素材庫及檔案搜尋未找到此原始 PNG。本次用內建 **imagegen** 以該截圖為參考製作一張 Demo 專用透明紙框；不是下載庫原檔，也不是從截圖直接裁出的原素材。保留暖米黃紙色、棕色疊層紙邊、柔和紙紋與淡角花。使用者截圖中的卡片底、棋盤背景、檔名文字不包含在新圖內。

- 本頁素材：`public/parchment-demo/art/parchment-reference.png`
- 尺寸：1254 × 1254，RGBA。
- 模式：內建 imagegen，參考圖編輯。
- 顯示：單一 Canvas 表面繪製九宮格，切片 200，以 2 倍解析度對齊像素；紙邊仍依框高度在 26px 以內調整，避免 CSS border-image 的內部拼接細線。
- 字色：為配合淺紙，展示層改為深墨棕；文字內容、位置、字級與斷行取自遊戲。

生成提示詞原文：

> Edit the user's attached screenshot to isolate and restore ONLY its blank parchment UI panel as a clean high-resolution game UI asset. The screenshot is the edit target. Faithfully preserve the shown cozy cartoon warm honey-cream paper, softly aged edges, brown layered folded sheets, slight curl at corners, tiny extremely faint corner flourishes, hand-painted texture and soft shadow. Remove the screenshot's gray checkerboard, surrounding rounded card, filename and dimensions completely. Real transparent background around the paper, no checkerboard baked in. Front-facing blank paper panel, almost square, compact outside margin, no perspective. For nine-slice UI adaptation keep corners and all edge detail within outer 10% of panel, make center broad very pale warm cream with restrained grain, quiet and readable for text. Straight overall four sides with slight organic waviness, rounded folded corners. No text or added symbols, no characters, no extra objects. Produce a single complete blank panel centered filling 94% of image, 1024x1024 or similar high-resolution square.

## 隔離與資料

所有展示檔案在 `public/parchment-demo/`。本頁為原生 HTML / CSS / JavaScript，不新增依賴，也不載入正式遊戲場景程式。

- `index.html`：審閱入口。
- `demo.css`：僅本頁載入的樣式，`pd-` 命名。
- `demo.js`：切換畫面、比較、尺寸標注及按鈕回饋。
- `views.json`：從當前 Phaser 場景實測的各框座標與展示資料。
- `scenes/`：目前遊戲定格的原版、隱藏待換皮 UI 後的底圖，以及文字貼圖。
- `art/`：Demo 專用紙面及必要的既有人物／圖示複本。

定格資料透過測試瀏覽器讀取已運作的場景，使用 `getBounds()`、原始框幾何與 Phaser 文字 canvas 提取，沒有為擷取而修改遊戲原始碼。遊戲內動畫不在本頁重新執行。這使兩種外觀可以在同一個定格上比較。

畫面保留 1280 × 720 基準，使用同一縮放容器整體適配瀏覽器。小螢幕上所有物件同時縮小，保持與遊戲相同的空間比例。

## 完成檢查（2026-11-26）

目前共 15 個畫面、18 個主要非對話文字框。首版曾在兩個入口逐一驗證所有畫面；本次在桌面 1440px、手機 390px 複測招兵、歷史旁白、武器選擇、反擊與出擊 HUD，並於 4173 檢查窄型目標提示框。原版／紙面切換、文字圖片、按鈕懸停／按壓／試樣跳轉正常，沒有腳本錯誤、404 或頁面橫向溢出。

已完成 `npm run build`。遊戲 `src/`、原始圖片、腳本與設定檔經雜湊比對無改動；正式遊戲主程式產物仍為原來的 `index-CvmwdZj_.js`。新增展示原始檔只位於 `public/parchment-demo/`，建置複本位於 `dist/parchment-demo/`。

本次 Demo 調整：刪除武器選擇外層大框，保留其上方提示文字與小框原位置；移除武器小框橫分隔線和戰鬥 HUD 的裝飾豎分隔線。原版對照圖仍呈現未修改的正式遊戲。
