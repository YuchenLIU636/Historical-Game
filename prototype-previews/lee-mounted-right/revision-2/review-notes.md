# 第二版預覽狀態

已完成獨立預覽，尚未接入遊戲；等待使用者審閱動作。

- 14張640×640透明PNG（首尾相同，13個不同姿勢）、2560×2560圖集、白底GIF、contact sheet和manifest。
- 循環1000ms：首尾各20ms，其餘各80ms。
- 修補00/13的畫風閃變、04的前腿提前伸展、12的回環姿勢。
- 瀏覽器實測連續播放、暫停、下一幀、半速、白/深底、向右位移；最終執行沒有頁面或控制台錯誤。
- 結構檢查通過：尺寸、透明通道、畫布邊界、首尾位元組一致、關鍵幀一致、GIF14格和總時長；沒有可見洋紅色鍵殘留。
- 技能的通用驗證器仍回報 unstable foot baseline：它要求每格最低不透明像素完全相同。騰空格的蹄必須離地，不能用逐格挪動或補點偽造通過。這不等於已證明每個接地姿勢符合物理，動作自然度仍以預覽審閱為準。
- 原有src、assets、dist均未修改。修補僅在本預覽資料夾；第一版保留。

預覽：http://127.0.0.1:5173/prototype-previews/lee-mounted-right/revision-2/
GIF：http://127.0.0.1:5173/prototype-previews/lee-mounted-right/revision-2/ride/preview.gif

若本機伺服器未啟動，在專案終端執行 npm run dev。
