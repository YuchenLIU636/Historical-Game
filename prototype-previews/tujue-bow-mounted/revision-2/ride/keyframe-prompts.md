# TujueBow 第二版：仅修正前腿动作

第一版各批原图为编辑目标。真实赛马截图仅提供前腿运动相位，不能改变人物、马头/马身/后腿、武器、鞍具、笔触与比例。保持共享缩放 .82、平移 (63,63)、640×640 画布及 440ms 时序。禁止程序绘制、旋转或复制肢体。

参考：/private/tmp/race-motion-reference/four-key-poses.png（向右镜像的四关键相位）及 cycle55-contact.jpg（原视频向左的连续截图）。模糊远侧蹄瞬间接触不可精确量测，作为姿态参考而非足底测量。

## 共同编辑约束

SURGICAL FRONT-LEGS-ONLY ANIMATION EDIT of the FIRST image. Exactly same 1254x1254 sheet, 2x2 grid of equal627x627 cells, same subject scale and placements. Do NOT regenerate the rider, horse head, neck, chest/barrel, hindquarters, hind legs, tail, clothing, bow, arrows, hands, bridle, reins, saddle or two circular ornaments. Keep those source-image appearances, outlines, colors, shape and poses locked. Only replace BOTH horse FORELEGS, below the breast/shoulder attachments, with anatomically natural continuous gallop forelegs. Never copy the photographic horse or jockey into the cartoon. Preserve the source hand-drawn paper-pencil style and original long slender horse leg proportions. Pure magenta background remains unchanged. No text, labels, diagrams or extra limbs. Exactly two forelegs plus two existing hindlegs.
The second image is a real horse-motion reference ONLY for foreleg pose and timing. It is already mirrored to face RIGHT. Copy the chronological foreleg phase of each matching reference cell into the corresponding cartoon cell, leaving the entire rest of the cartoon unchanged. Study forearm/carpus/fetlock/hoof, do not simply draw two right-angle rectangles. Natural curved knees/carpal flexion and tapered cannon bones; hoof small and level near landing. Front legs are continuously staggered: one advances while the other recovers, they never make matching squared brackets or synchronized bunny-hop feet.

## 四关键帧，同批修正

02 TOP LEFT: match real reference02/55.08s collected recovery. Briefly folded forelegs, but staggered, one slightly lower and farther back under chest, the other just starting forward. No two identical folded rectangles. Near hoof roughly local(325,440), far hoof(365,425); wrists bend smoothly, not square. Keep the original hind legs and all torso pixels/scale/placement.

05 TOP RIGHT: match real reference05/55.20s. Near front leg ALREADY REACHES FORWARD AND DOWN, long open forearm slant screen-right, knee slightly bent, hoof about local(495,448). Far front leg remains in backward-folded recovery under breast, hoof about(350,440). STRONG ASYMMETRY: one open forward-reaching leg and one folded trailing leg. Both hooves airborne. Do not leave both forelegs retracted; do not make near leg point straight down.

08 BOTTOM LEFT: match real reference08/55.28s reaching/first landing. Near foreleg long, reaches forward/down to the ground, hoof around local(490,520). Far foreleg follows a little behind/higher with a slight wrist bend, hoof about(440,485), about to land. Distinct front/back split, not two parallel sticks and not a square knee. Keep current rear legs exactly unchanged.

11 BOTTOM RIGHT: match real reference11/55.40s fore-support transfer. BOTH forelegs are now long and separated fore-aft: one supporting foreleg sweeps BACKWARD behind shoulder to hoof around local(320,520), while the other is farther FORWARD/down at hoof around(430,500), in the next support/lift phase. The front pair forms a natural open front/back V under chest, NOT one vertical pole plus one permanently raised Z-shaped leg. Knees largely open at support, fetlocks flexible. Preserve existing hind legs and rider exactly.

00/13 同一连续奔跑接点：承重前腿继续向肩后扫，另一条腿开始柔和抬起回收，接向01/02。不能保留固定方框腿，不能混入站姿。

时长：[20,40,40,40,40,40,20,20,40,40,40,20,20,20]。

## 补间与最终修正

使用固定 A/B 标记追踪：A 为05中已向前伸的前腿，B 为延迟前送的另一腿；此标记不在循环中交换，不以当前哪条腿更靠前来重新命名。

01：前腿刚离开后扫，错开开始回收。03：A腕部尚弯、开始前送；B仍回折。04：A继续展开，B延迟。06：A前下伸、B开始展开。07：A下探到接地高度，B仍稍高。09：两前肢先后交接支撑，蹄间距收窄。10：两支撑蹄连续向后经过，不在低位向前跳。12：一腿完成后扫，另一开始柔和抬起。00/13继续后扫接点后进入01。

修正要求：限定每个627px格的胸下前腿局部区域，所有后腿/人马身份/鞍具不动；07仅延长最前方前腿向下，10仅把回前的支撑蹄向后移，00仅把末段支撑蹄后移以对齐时间方向。所有新肢体画面来自模型编辑；切片脚本不参与造动。

