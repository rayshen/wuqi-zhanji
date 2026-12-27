# 龙沙旧梦 · 单机试玩 0.1

用浏览器打开 web/index.html 即可运行，所有 Web 资源都在包内。Android 工程为本地 WebView 壳，未声明网络或存储权限。各职业在当前应用或浏览器中独立存档，清除数据或卸载会丢失进度。HTML 与安卓的存档相互独立。首杀掉紫色武器，北侧统领掉火龙档装备。返回城镇会清除地面掉落并重置怪物。

## 构建
- 使用 Node.js 运行 `node bundle.cjs` 得到 build/Longsha.html。
- Android 需 JDK 17，平台 35 的 android.jar，build-tools 35 及 zip。在 PATH 中加入构建工具，设置 ANDROID_JAR 为 android.jar 绝对路径，KEYSTORE 为签名库绝对路径，KS_PASS 为签名库口令。运行 `bash build.sh` 生成 build/Longsha.apk。私钥未附在包内，换用不同签名不能覆盖原安装。
- web/game.js 负责规则与存档，render.js 负责绘制，ui.js 负责触屏和界面，audio.js 为合成音效。
- Web 目录已有编译好的资源，无需联网。pack.cjs 仅在需要重新整理动作图集时使用。它依赖 sharp 和 flareteam/flare-game 源码，参数为 Flare 仓库根路径。
- test.cjs 在解压目录运行，需要 playwright 和 Chrome。它会用全新的浏览器上下文运行试玩流程。

## 素材
角色、武器衣甲、敌人、技能特效和帧表来自 Flare 的 fantasycore 模组。图片已缩小并转为 WebP，动作表已转换为 JSON。对应图集和帧表沿用 CC BY-SA 3.0，另有标注者除外。原作者、来源、完整许可可见 NOTICE.txt 和游戏内「界面 → 素材署名」。地图、物品图标使用生成的原创资源。本试玩不包含《热血传奇》客户端文件。
