# 无旗战纪

各版本的游戏资源、H5 源码和 Android 工程按原目录保存在 `work/` 下。

| 版本 | 目录 |
| --- | --- |
| 2D 2.2.2 | [release-222](work/release-222/) |
| 2.5D 锁视角 | [oblique](work/oblique/) |
| 3D 自由视角 | [orbit](work/orbit/) |
| 3D 高画质开发版 | [ultra](work/ultra/) |

高画质版是开发中的快照。需要运行已发布的自由视角版本时，进入 `work/orbit/` 依次执行 `npm ci` 和 `npm run build`，用浏览器打开 `build/Longsha.html`。其他版本的构建和测试方法见各自目录中的说明。

Android 打包需要本机 SDK 和签名配置。签名文件、密码、构建产物与个人附件不入库。
