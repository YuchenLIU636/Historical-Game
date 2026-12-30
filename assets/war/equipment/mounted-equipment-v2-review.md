# 腰間佩刀與背弓局部驗證

佩刀沿用原始 lee-waist-dao.png；新增 lee-waist-dao-v2.json，舊參數保留。實際皮掛帶左端(110,318)接至人物640幀的腰帶(306,328)，刀鞘仍沿腿外垂下。未改刀圖、人物或馬匹像素。

背弓由內建 image_gen 參照 LeeArrow.jpeg 的弓具與漫畫風格生成，另存 lee-back-bow-v1.png/json。後處理僅裁透明外圍；原生RGBA保留，弓內側透明。原箭筒仍由人物圖集顯示，未增加或覆蓋箭筒。弓的握柄掛點在人物(273,311)，整件裝備角度-16度，顯示高度180個640幀像素，層級為人物depth-0.1。

已於本地Chrome開發頁動態載入MountedBow模組測試（尚未由本代理改LeeMounted/Battle1接入）。檢查到腰掛與背弓各一件、人物座標(420,535)與scale231/371不變、無頁面錯誤。截圖：/private/tmp/mounted-equipment-v2-detail.png 與 mounted-equipment-v2-full.png。佩刀掛帶連至腰帶，背弓從肩後露出，原箭筒在前層。

場景重啟時舊人物、舊背弓均銷毀，postupdate監聽數由2回到原佩刀的1，沒有裝備殘留。最終正式接入、最新馬匹圖集與生產版本檢查由主代理完成；本記錄不聲稱該部分已驗證。
