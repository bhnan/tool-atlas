# 共享动画模板

`template.mjs` 统一生成章节容器、章节卡、页脚和进度点；`assets/common.js` 提供可逐帧跳转的 GSAP 动画；`assets/styles.css`、本地字体及 GSAP 运行时供两个项目共用。各工具的 `story.mjs` 和场景脚本分别保留在自己的目录。

GSAP 3.15.0 的运行时不入库；首次检出后运行 `npm install --prefix video/shared --no-save --no-package-lock --ignore-scripts gsap@3.15.0`，再将 `video/shared/node_modules/gsap/dist/gsap.min.js` 复制到 `video/shared/assets/vendor/gsap.min.js`。上游作者及许可信息保留在下载的原始文件和 `assets/vendor/gsap-license.txt` 中。

HyperFrames 编译器在各项目根目录查找资源，因此共享资源以构建副本同步到每个项目：在仓库根目录运行：

```sh
node video/shared/sync.mjs video/hand-drill
node video/shared/sync.mjs video/electric-drill
node video/hand-drill/scripts/build-data.mjs
node video/hand-drill/scripts/build-scenes.mjs
node video/electric-drill/scripts/build-data.mjs
node video/electric-drill/scripts/build-scenes.mjs
```

改动共享样式、字体或公共动画时，以 `video/shared/assets/` 为准，重新同步两边。文字带来源 ID；视频只展示各自工具的装配和机构。`gear-art.mjs` 与网站共用渐开线齿轮几何，字体及插画本地加载。各项目中的渲染 MP4 被忽略；经审核的网页版本保存在 `dist/videos/`。
