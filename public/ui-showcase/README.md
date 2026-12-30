# 中國古風 RPG UI 展示頁

這個獨立 Demo 使用原生 HTML、CSS 和 JavaScript，沿用專案現有的 Vite 伺服器。上方以 1280 × 720 的參考畫布呈現 16:9 場景，下方提供可操作的元件比較。頁面採用本地素材，文字為繁體中文。

## 開啟方式

在 Historical-Game 專案終端執行 `npm run dev`，然後開啟 [開發伺服器展示頁](http://127.0.0.1:5173/ui-showcase/index.html)。如果伺服器已經運作，直接開啟網址即可。

要檢查建置後的頁面，先執行 `npm run build`，再執行 `npm run preview`，開啟 [建置預覽展示頁](http://127.0.0.1:4173/ui-showcase/index.html)。本專案的靜態伺服器需要完整的 `index.html` 路徑。

展示檔案放在 `public/ui-showcase/`。Vite 會在建置時將它們複製到 `dist/ui-showcase/`。正式遊戲使用原本的 `/` 入口；此 Demo 在自己的 URL 載入自己的腳本、狀態與樣式。CSS 使用 `ui-showcase`／`showcase-` 前綴。遊戲本身仍採 Phaser 3.90.0；這次展示頁透過瀏覽器 DOM 組裝 UI，Phaser 場景整合屬後續工作。

## 可操作的展示

| 區域 | 操作與預期效果 |
| --- | --- |
| 場景對話 | 點選「A · 宣紙」或「B · 木軸卷書」切換方案，再點「下一句」切換李世民／雲定興及對話。下方兩個方案也各有獨立的下一句按鈕。 |
| 消息與軍情 | 點「切換提示」依序在普通、警告、完成三種訊息之間循環。場景通知隨之切換，下方並列展示三種風格。 |
| 陣前指令 | 點「攻擊」「防禦」「使用技能」會顯示選取回饋。焦點位於頁面一般區域時，按 W、S、SPACE 可試看鍵帽按壓與文字回饋，鬆開 SPACE 會出現發射提示。 |
| 行軍進度 | 三條初值分別為任務 30%、經驗 60%、體力 85%。點「變更進度」輪換三個比例，點「還原」回到初值。 |
| 生命狀態 | 李世民初始 80／100，突厥士兵 35／100。點「模擬受擊」使兩者各減 15，最低為 0；場景左上血量同步更新。滿值／中等／低血量按鈕將兩者設為 100／50／15，低血量另加文字標記。 |
| 按鈕 | 展示「繼續」「確認」「返回」「取消」「開始戰鬥」「查看任務」。其中「返回」為禁用狀態，其餘點擊後顯示回饋。滑鼠懸停、按住，以及 Tab 鍵焦點有各自的視覺效果。 |
| 重設展示 | 恢復預設對話、宣紙方案、普通提示、進度及血量。 |

場景會按容器寬度等比縮放。元件比較區在較窄畫面改為單欄，鍵盤焦點有明確輪廓。系統開啟減少動態效果時，CSS 過渡與對話切換動畫會減少。

## 真正使用的素材

下表路徑均以專案根目錄為起點。元件下方的「完整路徑與製作方式」也可直接查看並開啟原 SVG 或 PNG。同一個原檔可由多個展示元件共用。

| 元件 | 原素材完整相對路徑 | 展示層的組裝方式 |
| --- | --- | --- |
| A 宣紙對話底板 | `public/assets/ui/library/colorosse-paper/paper-panel-ui-kit/panel-window.svg` | CSS border-image 九宮格，固定 20px 邊角，內部放人物姓名、頭像、正文與下一句操作。 |
| A 人物姓名牌 | `public/assets/ui/library/colorosse-paper/paper-dialogue-kit/png/name-plate@4x.png` | 原 4x PNG 背景，人物姓名為獨立文字。 |
| 下一句符號，兩方案共用 | `public/assets/ui/library/colorosse-paper/paper-dialogue-kit/continue-bright.svg` | 原 SVG 圖標與「下一句」按鈕組合，懸停時微幅向下位移。 |
| B 卷書紙面 | `public/assets/ui/library/freegameui/panels/panel_rect_parchment_03.svg` | 原紙面用作九宮格，兩側加入本頁 CSS 木軸。 |
| B 木牌姓名欄 | `public/assets/ui/library/freegameui/buttons/btn_square_wooden-plank_01.svg` | 原 SVG 木牌採 28 單位切片、10px 顯示邊框的 CSS border-image，姓名文字及陰影在展示層組裝。 |
| 三級通知底板 | `public/assets/ui/library/colorosse-paper/paper-modals/png/plate-info@4x.png` | 共用原底板圖層，CSS 調整提示級別底色、左側線條及標記。普通／警告／成功分別有「令／！／✓」。 |
| 攻擊圖標 | `public/assets/ui/library/freegameui/icons/ic_item_sword-iron_01.svg` | 原白色剪影經 CSS mask 呈現黛青色，外框為 CSS。 |
| 防禦圖標 | `public/assets/ui/library/freegameui/icons/ic_item_shield_01.svg` | 同上。 |
| 弓箭技能圖標 | `public/assets/ui/library/freegameui/icons/ic_item_bow-ornate-golden_01.svg` | 同上。 |
| 操作鍵帽 | `public/assets/ui/library/colorosse-paper/paper-input-prompts/png/key-wide@4x.png` | 原 4x PNG 鍵帽背景上疊加 W、S、SPACE 文字。 |
| 鍵帽按壓狀態 | `public/assets/ui/library/colorosse-paper/paper-input-prompts/png/key-pressed@4x.png` | 按鍵期間替換背景，並配合 2px 位移。 |
| 任務、體力與血量外框 | `public/assets/ui/library/colorosse-paper/paper-hud-bars/png/bar-frame@4x.png` | 原外框背景配 CSS 邊線；任務條另有分段刻度。 |
| 體力與玩家血量填充 | `public/assets/ui/library/colorosse-paper/paper-hud-bars/png/bar-fill-stamina@4x.png` | 原填充圖為紋理層，CSS 寬度表示數值，主色為玉綠。 |
| 敵軍血量填充 | `public/assets/ui/library/colorosse-paper/paper-hud-bars/png/bar-fill-health@4x.png` | 原填充圖為紋理層，CSS 寬度表示數值，主色為朱紅。 |
| 經驗條外框 | `public/assets/ui/library/colorosse-paper/paper-progression-kit/png/xp-bar-frame@4x.png` | 原外框背景，較纖細的 CSS 軌道。 |
| 任務與經驗填充 | `public/assets/ui/library/colorosse-paper/paper-progression-kit/png/xp-bar-fill@4x.png` | 原填充圖為紋理層，CSS 分別用淡金、黛青色表達兩種資源。 |
| 一般按鈕狀態 | `public/assets/ui/library/colorosse-paper/paper-panel-ui-kit/png/button-default@4x.png` | 原 4x PNG 背景加獨立文字、CSS 邊線。 |
| 懸停按鈕狀態 | `public/assets/ui/library/colorosse-paper/paper-panel-ui-kit/png/button-hover@4x.png` | CSS `:hover` 切換原素材。 |
| 按下按鈕狀態 | `public/assets/ui/library/colorosse-paper/paper-panel-ui-kit/png/button-pressed@4x.png` | CSS `:active` 切換原素材，配微幅按壓位移。 |
| 禁用按鈕狀態 | `public/assets/ui/library/colorosse-paper/paper-panel-ui-kit/png/button-disabled@4x.png` | 原禁用背景配 HTML `disabled`，用在「返回」樣本。 |

主要操作、取消／危險及小型按鈕共用上述四種 Paper 狀態圖，再由 CSS 設定主題色、尺寸和邊線。它們是同一組素材的用途變化。三種進度條使用外框與填充分層組裝，數值及互動由本頁 JavaScript 驅動。

## 既有遊戲圖片與新增裝飾

| 用途 | 原檔 | 本頁原樣複本 |
| --- | --- | --- |
| 16:9 場景背景 | `assets/backgrounds/changan-street.jpeg` | `public/ui-showcase/art/changan-street.jpeg` |
| 李世民頭像 | `assets/Lee/LeeSoldier2.png` | `public/ui-showcase/art/LeeSoldier2.png` |
| 雲定興頭像 | `assets/YunSoldier/YunDingxing/GeneralYun.png` | `public/ui-showcase/art/GeneralYun.png` |

三個複本已與原檔逐位元組比對一致。街景原尺寸為 1024 × 559，場景中採保持比例的 cover 顯示。兩張人物原圖皆為 2000 × 2000 的透明 PNG，透過 CSS 取景視窗呈現頭部；檔案本身保持原始內容。

本頁補充繪製的部分包括雁門印章、雲紋、卷軸木軸與端帽、人物頭像外框、通知標記、進度分段刻度、按鈕外框、陰影和互動配色。雲紋是 `showcase.js` 內的 SVG，頁籤印章為 `ornament.svg`，其他形狀主要位於 `showcase.css`。這些都是 Demo 顯示層的設計。既有下載素材與其原 License 檔保留在素材庫。

## 授權與選材紀錄

Colorosse 的作者為 **Oğuzhan Girgin**。本頁引用以下六包，各包均採 **CC BY 4.0**，允許商業使用並要求署名。頁面下方已列出作者、素材包名、授權及原始連結，也註明展示層新增了配色、佈局與動畫。

| 素材包 | 原始來源 |
| --- | --- |
| Paper Dialogue Kit | [官方頁面](https://www.colorosse.com/assets/2d/ui/paper-dialogue-kit) |
| Paper HUD Bars — health, mana and stamina | [官方頁面](https://www.colorosse.com/assets/2d/ui/paper-hud-bars) |
| Paper Input Prompts | [官方頁面](https://www.colorosse.com/assets/2d/ui/paper-input-prompts) |
| Paper Modals | [官方頁面](https://www.colorosse.com/assets/2d/ui/paper-modals) |
| Paper Panel UI Kit — single-framed panels and buttons | [官方頁面](https://www.colorosse.com/assets/2d/ui/paper-panel-ui-kit) |
| Paper Progression Kit | [官方頁面](https://www.colorosse.com/assets/2d/ui/paper-progression-kit) |

FreeGameUI 的作者為 **Yu-Rin-Chi Game Studio**，採 **CC0 1.0**，允許商用、修改和再分發，無強制署名。此頁引用其紙面、木牌和三個武器圖標，並在頁尾記錄來源。[官方授權](https://freegameui.net/license/)

所有原始授權及下載紀錄見 [素材庫署名文件](../assets/ui/library/LICENSES/ASSET_CREDITS.md)。逐檔尺寸和透明度可參考 [素材庫清單](../assets/ui/library/ASSET_INVENTORY.md)。既有遊戲人物和背景沿用專案自身的來源紀錄，其權利不由 UI 素材包授權涵蓋。

姓名牌、鍵帽、條形外框與填充、提示底板和四種按鈕狀態皆使用素材包原有的 4x PNG。這些元件作 CSS 長條背景時，原 SVG 的預設比例保留行為會令圖形縮在中央；選用原 PNG 可讓背景依展示尺寸鋪滿。SVG 與 PNG 原檔均保留原始內容。

選材時記錄了以下限制。

- Paper 的原 `dialogue-box.svg` 尾尖延伸到自身 viewBox 之外，且均勻九宮格容易拉動尾巴。本頁採用已提供 20px 邊角規格的 `panel-window.svg` 組裝宣紙方案。
- FreeGameUI 的武器原檔為白色剪影，即使名稱含 golden 或 iron。此頁以 CSS mask 配色，下載原檔仍是原色。
- FreeGameUI 的空進度軌道尚需另作填充，此頁選用具有分開外框與填充圖的 Paper 元件。
- `LeeIdea.jpg` 的實際編碼為 PNG，與副檔名不同。此頁選用副檔名及編碼一致的 `LeeSoldier2.png`。
- Kenney、Fantasy HUD、Fantasy Lite 目錄目前只有未完成下載的狀態記錄。頁面使用實際已取得的素材；像素風及厚重金屬外觀未列入本次方案。
- 頁尾會逐項檢查實際引用圖片是否可讀取。如有失敗，會顯示失敗項目的 URL，便於查找路徑或伺服器問題。

## 本頁檔案

`index.html` 定義展示區與來源說明，`showcase.css` 負責獨立樣式，`showcase.js` 負責對話、提示、數值與互動。`ornament.svg` 是新增的印章圖形，`art/` 是三個原圖複本。這份 `README.md` 記錄開啟方式與素材對應。
