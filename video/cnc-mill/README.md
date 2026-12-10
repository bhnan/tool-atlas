# 数控铣床：组装与运动（本地样片）

42 秒、1920×1080、30 fps、无声。页面中的数控铣床为一体式 C 形床身，组装段第一步展示完整床身。导程、同步带轮比和加工轨迹为教学示意。

`scripts/build-adapter.mjs` 从 `../../dist/models/cnc-mill.js` 构建可逐帧定位的 three.js 平涂贴纸画面；使用网站的 `cnc-kinematics.js` 计算导程、位移、轮比和加工轨迹，时间来自 HyperFrames 的 `hf-seek`，不使用系统时钟。适配器不修改网站模型。显示字幕的 10 mm、3 圈和 2 圈由同一数据生成。`story.mjs` 管理文案，模板和字体来自 `../shared/`。

在本目录准备好本地 esbuild 和项目字体后，执行：

```sh
node ../shared/sync.mjs .
node scripts/build-data.mjs
node scripts/build-scenes.mjs
ESBUILD_BIN=/path/to/esbuild node scripts/build-adapter.mjs
npx --no-install hyperframes@0.10.27 lint
npx --no-install hyperframes@0.10.27 check
HYPERFRAMES_BROWSER_PATH=/path/to/chrome npx --no-install hyperframes@0.10.27 render --output cnc-mill-1080.mp4 --fps 30
```

渲染产物仅放本地，不放网站、不提交。播放器、three.js 和字体均使用本地文件。
