# 李世民向右騎乘預覽規格

原始角色：assets/Lee/LeeRight.png（516×1504）
原始坐騎：assets/war/horseRight.png（1536×1536）

本輪僅製作獨立動畫預覽，待使用者確認後才接入戰鬥一。原素材、遊戲程式保持不變。

## 身分與拓撲
- LeeRight：向右側臉，黑色短髮與大眼，灰黑甲盔、金邊黃纓、黃色袖、綠邊灰鱗甲、棕腰帶、白褲紅綁腿、黑靴。保留原本可愛比例、紙感紋理和粗描線。
- horseRight：棕褐馬身、深棕鬃尾、黑蹄、同原圖臉型耳朵及輪廓。嚴格四條馬腿、一條尾巴，始終向畫面右側。
- activeFeature：四足交替前進，前後肢分別連接原肩、髖，不交換。
- rider limbs：近側腿保持在馬身可見側，膝蓋自然彎曲、靴子落於馬鐙；遠側腿由馬身合理遮擋。兩手始終握住頸前韁繩，不持弓、不放箭。
- passiveAccessory：短反曲弓（深木色與淺色握把）、深棕皮革弓袋及箭囊、少量暗紅綁帶，固定在腰鞍後側，不漂浮、不改側、不變成手持武器。
- activeWeapon：無；detachedProp：無。

## 動作
向右的中速騎行循環。四拍步態有清楚的抬蹄、向前擺、落地承重與向後蹬地；騎手骨盆隨馬背自然小幅起伏，頭部穩定、雙肩放鬆。尾巴與黃纓有小幅延遲擺動。
原地動畫用於向左滾動的背景，不在圖內畫地面或位移、煙塵、速度線。
預設14幀，00/13同一基準；02/05/08/11為四個共享生成關鍵姿勢，其他幀由模型補畫。

## 裝備設計依據與限制
中國古代騎兵風格化短反曲弓與皮革佩囊；屬於與既有漫畫風相符的設計，並非聲稱隋代考古復原。
參考：Royal Armouries, Arms and armour of the Mongol Empire（僅參考弓袋與箭囊攜帶邏輯）
https://royalarmouries.org/objects-and-stories/stories/the-mongols/arms-and-armour-of-the-mongol-empire
The Met, Quiver with Accessory（說明同類基本囊形可見於七世紀中國及中亞美術）
https://www.metmuseum.org/art/collection/search/26588
