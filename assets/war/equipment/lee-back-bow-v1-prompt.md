# 李世民背弓 v1

生成工具：內建 image_gen。參考：assets/Lee/LeeArrow.jpeg，僅取既有歷史漫畫描線、木色與弓具風格。新增透明獨立裝備，沒有重畫人物、馬匹或動畫。

Prompt:

Use case: historical-scene. Asset type: one isolated 2D game equipment sprite, a carried ancient Chinese recurved bow. The reference image is ONLY for the simple hand-drawn historic comic art style and wooden bow palette; DO NOT output any person, horse, quiver, arrow, cloth, scenery, hands or body. Create ONLY ONE full bow with a relaxed taut string, not drawn for shooting. Side-on clean silhouette, vertically upright. Curved dark warm reddish-brown wood/horn limb on SCREEN-LEFT, slim pale brown straight string joining upper and lower tips on SCREEN-RIGHT. Short recurved tips, restrained tan wrapping on tips and middle leather grip, simple thick dark hand-drawn outlines, muted flat colors with subtle painted texture matching the reference. Long narrow shape, both tips visible, enough transparent margins on every side. This is a plain early medieval East Asian military bow, no pulleys, no sights, no modern compound parts, no fantasy spikes, no gold ornate decoration. Native transparent background; all empty space inside bow also fully transparent, no white fill, no checkerboard, no shadow or ground, no text. Single equipment object only, not a character sheet. Entire bow height around 900px on a square canvas.

後處理：僅裁去透明外圍，保留裁切範圍內原生RGBA像素；不重新描繪或變形。弓的固定角度與位置由Phaser作整件裝備附著。
