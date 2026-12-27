# 无旗战纪 2.2.2　源码与测试

`web/` 是 Android WebView 和单文件 H5 共用的游戏实现。`android/` 提供横屏容器、本地资源和应用清单。`说明.md` 内含玩法更新、评分说明和本次验收记录。

## 编译

- 已用 Node.js 25.6.1 运行。执行 `node bundle.cjs` 生成 `build/Longsha.html`，由浏览器打开。游戏运行时不需要 Node 或联网。
- 构建 APK 需 JDK 17、Android SDK 平台 35、Build Tools 的 `aapt2`、`d8`、`zipalign`、`apksigner` 及 `zip`。把可执行文件目录放入 PATH。设置 ANDROID_JAR 指向 android.jar，KEYSTORE 指向本机签名库，KS_PASS 通过环境传入，随后执行 `bash build.sh`，输出 `build/Longsha.apk`。源码包内不含私钥或密码，覆盖安装须沿用原签名。
- 浏览器回归需要可被 Node 解析的 Playwright、Chrome 和 unzip。先运行 `node bundle.cjs`，再分别运行 `node navigation-browser.cjs`、`node review-browser.cjs` 和 `node v2-browser.cjs`。测试截图在 build 目录生成。
- 存档迁移运行 `node save-test.cjs build/Longsha.apk 路径/Wuqi-2.2.1.apk`。测试使用隔离的浏览器数据和本地拦截的 APK 资源。

## 光效

`web/regalia.js` 读取穿戴状态并在 `web/render.js` 的人物绘制前后各投影一次。`node regalia-browser.cjs` 验证三职业的实际穿脱、试穿和图层。安装 ffmpeg 后，`node regalia-preview.cjs` 可生成三栏光效视频。

## 羽翼

`web/plumage.js` 生成单片羽毛和金饰，按角色步时、朝向、关节角度与弹簧阻尼更新姿态。`web/render.js` 在绘制人物身体前后分别绘制远近翼。惯性保存在仅供渲染的 WeakMap 中，角色和存档不增加字段。

在生成 H5 后运行 `node wings-test.cjs` 可检查投影和惯性。`node wings-gallery.cjs` 输出静态图组，`node wings-preview.cjs` 使用 ffmpeg 录制 `build/Wings.mp4`。两者都读构建后的游戏，不依赖已有存档。

## 快速验证

- `node upgrade-22.cjs` 验证三职业、幸运战力、上下限变化、左右手、锁和套装。固定示例为 `fresh(0,300,11)`，候选武器为 `{...item(0,10,4),luck:1}`。
- `node inventory-22.cjs` 验证生肖、重复转星砂、满包、回收确认和旧档迁移。
- `suite.txt` 每行最后一个数字是退出码。去掉该数字后，以 node 运行对应脚本即可复现。战斗全量模拟请保留 `node logic-test.cjs --combat` 的参数。

## 修改入口

| 功能 | 文件 |
|---|---|
| 实际掷点、攻击均值、综合战力、双手槽位 | `web/data.js` |
| 试穿、筛选、推荐、背包容量与自动回收 | `web/game.js` |
| 装备详情、属性、拾取、物品格和批量回收 | `web/ui.js`、`web/options.js` |
| 模块导航、暂存与凭证 | `web/panels.js` |
| 生肖持有、佩戴、兑换和旧档初始化 | `web/realms.js` |
| 界面与横屏布局 | `web/style.css` |

