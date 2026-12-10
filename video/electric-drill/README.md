# 有线电钻：组装与传动（本地版）

43 秒，1920×1080、30 fps、无声。重点展示拆壳、扳机、电机、两级齿轮、卡盘和整体运转；齿数和转速仅为示意。三维传动链和伞齿轮分别使用网站的 `dist/models/gear-geometry.js` 和 `dist/models/bevel-geometry.js`：直齿轮为 8:32、10:30；二维正视图采用相同模数、压力角与齿廓，但为看清齿形而缩短了齿顶；卡盘钥匙和齿圈为 12:24 的球面渐开线教学模型，齿根有简化，不是制造图。

`scripts/drive-view.mjs` 和 `scripts/bevel-view.mjs` 从上述网站模块生成传动链和空间齿轮，通过 HyperFrames 的 `hf-seek` 协议按指定时间渲染；three.js 内置的动画帧循环在本地打包时禁用，随机数固定种子，不使用网络或系统时钟。通过 `scripts/build-bevel-bundle.mjs` 重建时，设置 `ESBUILD_BIN` 指向本地 esbuild，然后在本项目目录运行该脚本。three.js 0.170.0 和许可证保存在 `assets/vendor/`；伞齿构造的 Apache 2.0 许可见网站模型目录。导向孔是额外的环形套筒教学示意，卡爪沿简化的斜向轨迹前进；不是具体产品的实测结构。

`story.mjs` 管理文案及来源 ID，共用模板、字体及通用构建命令见 `../shared/README.md`。源项目内的渲染文件不提交；网页使用 `dist/videos/` 中的发布版本。
