# 无旗战纪 · 3D

基于 2.2.2 的自由视角独立版。Android 8 及以上可安装，桌面图标右下角为蓝色立方体。直接安装 `Wuqi-3D.apk`，保留现有 2D 和锁视角 2.5D。三者使用独立的应用 ID 和存档，新版不会自动导入旧角色。

| 版本 | Android 应用 ID | 本地存档键 |
| --- | --- | --- |
| 2D 2.2.2 | `studio.dune.longsha` | `longsha-1.0` |
| 2.5D 2.2.2-depth.1 | `studio.dune.longshadepth` | `longsha-depth-1.0` |
| 3D 2.2.2-orbit.1 | `studio.dune.longshaorbit` | `longsha-orbit-1.0` |

## 先试镜头

1. 横屏开门后选战士、法师或道士，点「三境试战」，无需起名。点「龙沙城」可以围着角色转一圈，看人群、传送门和远处楼阁。
2. 左上角「试战 · 退出」返回选角。选法师进「荒矿野外」，转到侧面看矿蛛和法术。选战士进「尸王殿」，试试平视时点双头首领的胸口，再点挂机，战斗中也能拖动。
3. 试战创建临时的 80 级角色，不保存掉落、消耗或升级。要保存进度，在选角页起名并点「创建并进入」。浏览器可直接打开 `Wuqi-3D.html`，进度保存在当前浏览器，与 Android 版分开。

## 操作

| 动作 | 效果 |
| --- | --- |
| 在画面中央或右侧空白处单指上下拖 | 下拖降到 0° 平视，上拖最高到 72° 俯视，停手保留角度 |
| 单指左右拖 | 绕角色水平旋转，可连续转整圈 |
| 在场景上双指捏合、张开 | 拉远、拉近，可用范围为 0.64 到 1.65 倍。电脑用鼠标滚轮 |
| 左上「平视」或「俯视」 | 切到 0° 或 46°，保留当前朝向并恢复普通远近 |
| 左上「回正」 | 朝北，31° 斜俯视，1 倍距离 |
| 左下方按住拖动 | 摇杆按当前镜头朝向移动，可同时用右手转镜头。小地图朝北，黄色箭头指向画面前方 |
| 轻点地面、人物或怪物 | 走路、交互或锁定。平视时点天空不会寻路 |

## 范围与限制

- 自由视角覆盖龙沙城、废弃矿井外场和矿洞尸王殿。其余地图和活动沿用 2D。选角和装备预览保持固定机位。设备需要 WebGL 2，否则会显示提示，地图回到 2D。
- 场景使用透视投影和骨骼网格。近处山石、城墙和人群遮挡角色时会淡出。为了方便看清站位和预警，贴身混战可以把角度抬高。姓名、伤害数字、部分技能和掉落光效由界面层投影绘制。
- 移动、碰撞、技能判定、伤害、掉落、首领 AI、职业、背包和成长沿用原有规则。镜头只改变观察和输入方向。尸王殿试战入场时镜头略偏向一侧，方便分辨角色和首领。

## 开发与校验

`web/orbit.js` 处理相机、触摸、逆投影和远景，`web/projected.js` 处理交互与战斗标记，`web/oblique.js` 负责渲染、模型点选和人物预览。`realm3.js`、`finish3.js`、`sculpt.js`、`panoply.js`、`figures.js` 负责场景、材质、网格和骨骼。资源均随包提供，Three.js 位于 `web/three-local.js`，保留许可证。

- 运行 `npm ci` 安装开发依赖。按需运行 `npm run vendor` 重新生成 Three.js。运行 `npm run build` 输出单文件 `build/Longsha.html`。
- 安装 Chrome 后运行 `npm test` 检查 H5 的相机、触摸、进图、战斗、存档隔离和缺少 WebGL 时的回退。`node suite.cjs` 运行 50 项游戏逻辑测试。
- Android 打包需要 JDK 17、Android 35 的 android.jar 和 Android Build Tools。配置 ANDROID_JAR、KEYSTORE 和 KS_PASS，并把 d8、aapt2、zipalign、apksigner 加入 PATH。运行 `bash build.sh`，产物为 `build/Longsha.apk`。源码不含签名密钥和密码。
- 运行 `node oblique-test.cjs build/Longsha.apk` 和 `node save-test.cjs build/Longsha.apk`，在独立 Chrome 上下文中直接读取包内资源。内外屏以浏览器视口模拟，未在 vivo 折叠屏上测量帧率、功耗或安装表现。
- `node preview-depth.cjs` 需要 FFmpeg，以固定模拟步长采样 H5，生成 1280×720、24 帧的无声演示。发布目录中为 `Orbit.mp4`，演示帧率不代表手机实际帧率。
