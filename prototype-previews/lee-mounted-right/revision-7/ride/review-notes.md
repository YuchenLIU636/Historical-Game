# 第七版驗證

內建image_gen修正馬匹頭頸/口鼻/筆觸，保持已認可四腿相位、騎手與14格440ms節奏；首批A錯抄腿姿已拒用、重做。鬃毛和尾端仍有重繪差異，部分補間亮度仍有細微差異，不宣稱完全復原或已獲使用者認可。

佩劍皮掛帶端(110,318)連腰帶(306,328)；背弓(273,311)、height180、angle−16、depth−0.1，保留原箭筒。原圖、原刀資產與舊版保留。

檢查通過：RGBA640×640共14格；13不同畫格；00=13=baseline；四keyframe/fullframe及atlas精確相同；白底GIF14格440ms；無裁切、指定洋紅殘留檢查0。奔跑含騰空，因此最低像素不作逐格齊平，不改scale或位置掩蓋問題。

npm run build成功，僅既有bundle大小提示。Chrome玩家4173/開發5173實際載入v7及兩件裝備；五騎兵完整播14格，原坐標、origin、scale、背景360px/s30秒及敵軍隊形保持。重啟後8物件、2個postupdate裝備監聽，各裝備1件，舊物件銷毀，無pageerror或資源失敗。正式版無開發選單；測試從既有NightCampCutscene結束入口進Battle1，未手動重播整章。

獨立第七版預覽包含兩件裝備；播放/暫停/單格/半速/背景/移動控制通過。GIF不含獨立裝備，頁面已明示。

原遊戲僅LeeMounted.js、MountedDao.js、lee-mounted-ride.json改動。其他場景與第六版未改。比對時排除系統.DS_Store；另觀測到一個無關YunSoldier素材不再存在（見manifest），本輪工具未刪除該檔，未推測原因或擅自還原。
