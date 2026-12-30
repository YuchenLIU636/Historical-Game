# TujueBow 向右骑马奔跑：身份锁与生成提示

身份来源：`assets/war/TujueBow.png`。保持原图人物面孔、灰色毛边帽与红棕缨、蓝衣、灰格甲、背弓箭袋，以及原棕马的马脸、鬃尾、长腿比例、红棕缰绳和两枚圆形鞍饰。原图保持不动；标准化仅用于参考。

全身姿态由内置 image_gen 生成；本地处理仅去底、等格切片、共享缩放与平移、打包。双手保持控缰，背弓不射箭。骑手较直立，前倾约 10–15°，髋膝肘小幅吸震。

四拍右领：远后 → 近后 → 远前 → 近前 → 收腿腾空。00/13 采用同一生成的奔跑基准，用户要求覆盖技能默认站姿端点。

## 共同提示

Use the provided TujueBow reference image as the EXACT visual identity source, not loose inspiration. This is the SAME specific mounted archer in every sprite: soft paper-and-pencil historical cartoon, warm muted colors and slightly irregular dark ink outlines, subtle paper grain and flat restrained shading. Small simple pale side-profile face with a single black oval eye and small curved mouth, no beard. Charcoal segmented cap with a broad fluffy cream fur band and reddish-brown curved plume; tan stitched neckguard/scarf; square-grid grey lamellar cuirass and shoulder guards, muted blue long sleeves and tunic skirt, dark wrist guards with red-brown cuffs, tan trousers, black knee boots, silver stirrup. Bow and brown quiver with pale arrow feathers remain on his BACK at screen-left of his torso, same shape and length as reference; they are passive equipment and never held or fired. BOTH HANDS remain at their original low rein-control locations, connected to their original shoulders: screen-left hand nearer saddle, screen-right hand slightly forward on reins. No hand swap. Preserve both hands. 
The SAME medium-brown horse: very long slender legs as in the source, distinct long oval muzzle and round black eye, original pointed ears, dark-brown uneven mane and dark flowing tail; muted red-brown bridle and breast/croup straps with pale round studs; exactly TWO red-brown round dangling ornaments on visible croup strap; rectangular taupe saddle cloth with stitched edge and reddish-brown saddle. Preserve muzzle, mane shape, horse/rider size relationship, long legs, original costume and every signature piece. Never substitute a different rider or horse. Do not redesign, simplify, beautify, add/remove details, change proportions, change palette or outline style.
Only change whole-body pose and animation timing. Facing RIGHT always, no mirroring. Four horse legs retain identity: near front/right fore, far front/left fore, near hind/right hind, far hind/left hind. Far legs darker for separation. Rider sits relatively upright with only 10–15 degree forward lean, chest lifted; hips follow saddle, knees and elbows softly absorb, head moves a little less than saddle. No racing-jockey crouch, no shooting. Bow/quiver follow the back.
Four-beat right-lead transverse gallop: left hind -> right hind -> left fore -> right fore -> collected suspension. NEVER bunny-hop with the two fronts or two hinds synchronized. Grounded hooves move backward relative to the body before lifting; recovery arcs lift before moving forward. Only one collected airborne phase, no spread-eagle flying pose.

Output a square 1254x1254 image with EXACTLY FOUR full-body sprites, a 2x2 grid of four identical 627x627 square cells, no text or grid lines. Within EVERY cell use identical character scale and fixed center: horse barrel centered approximately x315 y375; rider head around x306 y155; invisible ground y540. Whole rider+horse height roughly 460px from plume to ground, consistent original long leg and head/body proportions, whole outline fits x65..565 y65..550. Same camera, same zoom. Allow small true bob/rock but no auto-fit size differences. Complete plume, bow, ears, tail, all hooves and harness inside each cell with broad safety margins. Centered equal slots, large gutters, NO overlap or neighbor fragments, no shadows, labels, text, dust, effects, floor line or extra objects. Background is pure flat magenta #ff00ff for later noncreative alpha extraction; no magenta in the subject.

## 四个同批关键帧

02 TOP LEFT: collected suspension shortly after foreleg push-off: all four hooves clear of ground, forelegs folded back under chest at unequal angles, hind legs flexing forward under belly but offset from each other, far left hind begins reaching down. Horse body modestly elevated, rider hips follow while shoulders stable and upright.

05 TOP RIGHT: hindquarter support and push: far left hind is completing push and lifting, near right hind grounded under/behind belly extending rearward to propel. Far left fore reaches forward/down but is not yet fully bearing weight; near right fore is more flexed and about to advance. Long legs clearly offset, horse chest begins to rise, rider hips absorb with softly bent knees.

08 BOTTOM LEFT: foreleg touchdown transfer: far left fore makes first contact forward of shoulder and begins loading; near right fore reaches farther forward and lower, still just above ground. Both hinds trail behind at different angles after push. Spine long but not rubbery, horse head extends slightly, rider hands follow forward subtly and torso upright.

11 BOTTOM RIGHT: near right fore supporting under shoulder as body passes over it, far left fore already unweights and folds back; hind legs begin folding forward under belly, visibly behind their eventual collected position. Forequarters lower slightly with weight, rider knees and elbows absorb, not rigid. This leads toward late-fore-support baseline then collected flight.

时长毫秒：`[20,40,40,40,40,40,20,20,40,40,40,20,20,20]`；总长 440ms。


## 最终定向修正约束

- 05：后肢承重推进，两前蹄仍在空中，避免对角小跑站姿。
- 08：两后腿伸向身后且错开，前肢先后接地，避免继续收腹。
- 补间04/06：仅由模型重画原错误腿姿，前腿保持空中；承重后腿延长至邻帧地面，避免提前前肢落地与短腿跳变。
- 补间07：最先接地前蹄下探至地面，避免另一个四腿全展腾空段。
- 补间10：承重前蹄位于肩下而非过早后甩，接向11、12、00时依序向后经过。
- 所有修正保持原衣甲、背弓箭、鞍具、马脸和四肢数量；不采用程序肢体变形。
