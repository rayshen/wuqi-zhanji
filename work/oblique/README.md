# 无旗战纪 · 2.5D

基于 2.2.2 的独立锁视角版本，Android 8 及以上。应用名末尾有「2.5D」，图标右下角有金色立方体。2D 和 2.5D 可以并排安装。保留手机上的原版，直接安装新 APK 即可。两边从各自的角色栏读写存档，不会自动复制旧号。

| 版本 | Android 应用 ID | 本地存档键 |
| --- | --- | --- |
| 2D 2.2.2 | `studio.dune.longsha` | `longsha-1.0` |
| 2.5D 2.2.2-depth.1 | `studio.dune.longshadepth` | `longsha-depth-1.0` |

## 先试三张地图

1. 横屏开门，点战士、法师或道士，再点「三境试战」。可以不输入名字。
2. 龙沙城看人群、八向行走和传送阵。荒矿野外是废弃矿井的外场，可以点矿蛛，再点挂机。尸王殿可直接看双头首领，点胸口锁定，再点挂机。
3. 点左上「试战 · 退出」回选角页。试战角色为临时的 80 级新角色，沿用原版基础装备。战利品、升级、药品消耗都不会写入正式角色。如有弹窗，先关掉弹窗。
4. 要保存进度，在选角页取名并点「创建并进入」。正式角色照常走地图和传送流程。H5 存档在当前浏览器，和 Android 版分开保存。

点头像可进角色页并拖动转身。左上「展开」可查看任务、组队、设置和聊天，右上箭头可展开全部快捷功能。左下区域按住拖动起步，右手可同时操作技能。

## 画面与游戏规则

- 选角和角色预览使用立体模型。龙沙城、废弃矿井外场、矿洞尸王殿使用 WebGL 2、正交镜头和带骨骼的网格。三职业、尸兵、双头尸王、矿蛛有各自的形体或骨骼动作。人物在移动时摆臂，披风随步态摆动，穿戴达到原有门槛的衣服后显示羽翼。
- 选中圈贴在地面，立体模型重叠时按触点和深度选中。姓名、技能光效、预警和拾取提示仍由界面层绘制。三张以外的地图和活动保留 2D。设备缺少 WebGL 2 时，选角页会提示并切换到平面画面。
- 逻辑仍用 2.2.2 的地图、碰撞、移动格、技能判定、伤害、掉落、首领 AI、职业、背包与成长参数。独立版额外提供临时试战入口，不发放正式存档奖励。

## 开发与校验

`web/` 包含全部离线资源。`web/sculpt.js` 生成带骨骼权重的几何体，`panoply.js` 和 `figures.js` 负责人物、装备与怪物，`realm3.js` 负责布景，`finish3.js` 负责材质，`oblique.js` 处理相机、渲染与拾取。Three.js 依赖已编译进 `web/three-local.js`，文件头保留许可证。

- 使用 Node.js 和 npm。运行 `npm ci` 后可用 `npm run vendor` 重新生成 Three.js，`npm run build` 生成 `build/Longsha.html`。
- 安装 Chrome 后运行 `npm test` 检查 H5。`node suite.cjs` 运行 50 项游戏逻辑测试。`node preview-depth.cjs` 需要 FFmpeg，生成 1280×720、24 帧的无声演示。视频按固定的模拟时间步采样游戏界面，不能作为手机帧率依据。
- Android 打包用 JDK 17、Android 35 的 android.jar 和 Android Build Tools。设置 ANDROID_JAR、KEYSTORE、KS_PASS，让 d8、aapt2、zipalign 和 apksigner 位于 PATH，再运行 `bash build.sh`。签名密钥和密码未包含在源码中。
- 运行 `node oblique-test.cjs build/Longsha.apk` 与 `node save-test.cjs build/Longsha.apk`，在隔离浏览器中读取 APK 内的 WebView 资源，验证选角、试战、触控和存档。内外屏按浏览器视口模拟，未在 vivo 折叠屏真机测量帧率和功耗。
