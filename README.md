# 工具图谱 · 钻孔篇

从手捻钻和有线电钻出发，探索工具、零件、材料、制作工具和演化关系。网站是静态页面；结构参考 Terraria Wiki 的分类与物品页，文字及 SVG 示意图由本项目编写，不使用该站的图片或正文。

## 本地预览

在项目根目录运行 `python3 -m http.server 8733 --directory dist`，访问 `http://127.0.0.1:8733/`。主要页面：

- `/`：分类首页
- `/tools/`、`/tools/hand-drill/`、`/tools/electric-drill/`：工具列表和两种工具详情
- `/parts/`、`/parts/<id>/`：零件列表与详情
- `/materials/`、`/materials/<id>/`：材料列表与详情
- `/makers/`、`/makers/<id>/`：制作工具列表与详情
- `/evolution/`：钻孔工具演化示意图

使用支持 ES modules、import maps 和 WebGL 的现代浏览器。各页面是独立的静态 `index.html`，不需要后端或账号；不要直接以 `file://` 打开。照片在本地，两种工具的 3D 均通过 jsDelivr 的 import map 加载 Three.js 0.170.0，故 3D 需要网络连接；CDN 不可用时，其余数据仍可阅读。界面字体 IBM Plex Mono 和 Noto Serif SC 从 Google Fonts 加载；不可用时使用本机等宽和中文衬线字体。

GitHub Pages 项目站运行在 `/tool-atlas/` 子路径下。要本地模拟，可在临时预览父目录创建 `tool-atlas` 文件夹并复制 `dist/` 的内容，从父目录启动静态服务器，再访问 `http://127.0.0.1:端口/tool-atlas/`。站内引用均为相对路径；外部文献、授权及 CDN 为外部链接。

## 数据与页面

- `dist/data/catalog.js`：工具、时代、功能泳道、关系类型和来源；时代等宽，不是按年份比例绘制。
- `dist/data/hand-drill.js` 和 `electric-drill.js`：工具信息、零件 ID、可选材料、步骤和史实依据。
- `dist/data/parts.js` 与 `electric-parts.js`：零件及材料、制作工具、子组件 ID、工艺和数量；材料和制作设备分别记录在数据文件。
- `dist/data/graph.js`：验证 ID、来源和组件循环，提供递归反向查询与模型指标。各页“用于”根据正向引用计算；缺失或重复 ID 会报错，不会静默忽略。
- `dist/models/`、`dist/app.js`、`dist/electric-app.js`：交互 3D、标注、柔和阴影和工具详情。模型不对应特定出土整件，孔深为示意；手掌不计入零件。
- `dist/entity.js`、`dist/ui.js`：列表页、零件页、材料页和制作工具页的公共渲染与导航。
- `dist/theme.css`、`dist/theme.js`：亮暗主题和响应式外壳；首次跟随系统，手动选择后在浏览器 localStorage 保存，3D 场景灯光会随主题变化。
- `dist/icons/encyclopedia.svg`、`dist/icons/drills.svg`：项目绘制的扁平示意图；`dist/images/` 中是本地照片。

新增或修改数据后，运行 `npm run generate` 生成分类页和零件 / 材料 / 制作工具详情页，再运行 `npm test` 检查静态页面、相对路径和引用完整性。生成器与测试使用 Node.js 内置功能，不需要安装第三方依赖。工具详情和三维模型需要单独实现。

## 证据边界

工具与部件的结构和配方有明确“复原示意”标记；不能把教学模型直接当作出土器物或安全制作手册。演化图实线用于有直接来源的关系，虚线是功能或结构关联的推测。本版七条关系均未核实到直接来源，因而均为虚线；工具本身的来源不等于关系来源。

## 三维选件操作

点击零件列表或模型选中，描边保留原材质，其他零件变为半透明；鼠标悬停只显示较细描边，不会单独触发虚影。电枢和卡盘包含可单选的子件；选择组件时包括已建模的子件。点击模型空白处或按 Esc 清除选择并返回选择前视角；“回到整体”清除选择并回到整体视角。系统开启减少动态效果时不播放描边闪烁或镜头过渡。

## 新老模型比较口径

数值只反映本图已录入的必选模型，不是产品完整零件表或真实制造复杂度。递归展开已建模的组合件后只计末级条目类型，未展开的线缆插头、轴承及开关仍是简化组件而非单件；重复标准件按类型计并注明数量；材料及制作工具按 ID 去重，可选材料不计。最长制作链统计工具到材料或制作工具终点的关联步数；两边步数相同则不显示。电钻速度和 4:1 减速比是动画假设；钻头是演示道具，不计数。模型不是安全操作或维修手册。

## 图片署名和授权

所有照片均存于 `dist/images/`；页面显示时可能裁切。来源和许可链接也列在对应材料详情页。

| 文件 | 作者或来源 | 授权 | 原图 |
| --- | --- | --- | --- |
| `flint.jpg` | Andreas Trepte, www.avi-fauna.info | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) | [Flintstone.jpg](https://commons.wikimedia.org/wiki/File:Flintstone.jpg) |
| `wood.jpg` | 佚名；耶鲁大学美术馆 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | [Wooden Stick with Inscription](https://commons.wikimedia.org/wiki/File:Wooden_Stick_with_Inscription_-_YDEA_-_51811.jpg) |
| `fiber.jpg` | Aamiri77 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Flax fibers.JPG](https://commons.wikimedia.org/wiki/File:Flax_fibers.JPG) |
| `birch.jpg` | WiseMan42 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | [Birch bark from Denmark.jpg](https://commons.wikimedia.org/wiki/File:Birch_bark_from_Denmark.jpg) |
| `copper.jpg` | Raimond Spekking | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Copper coil](https://commons.wikimedia.org/wiki/File:ProfiCook_PC-EKI_1016_-_copper_coil-2587(crop).jpg) |
| `silicon-steel.jpg` | MikeRun | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Core of thin sheets of soft iron](https://commons.wikimedia.org/wiki/File:Core-of-thin-sheets-of-soft-iron.jpg)；薄钢片示意，硅含量未确认 |
| `engineering-plastic.jpg` | Gmhofmann | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [Polyamid granulate](https://commons.wikimedia.org/wiki/File:Polyamid-Granulat_4.10.jpg) |
| `graphite.jpg` | Karelj | [公有领域](https://commons.wikimedia.org/wiki/File:Grafit_1.jpg) | [Graphite](https://commons.wikimedia.org/wiki/File:Grafit_1.jpg) |
| `steel.jpg` | Alister 77 | [公有领域](https://commons.wikimedia.org/wiki/File:Assorted_bar_stock.jpg) | [Assorted bar stock](https://commons.wikimedia.org/wiki/File:Assorted_bar_stock.jpg)；混合金属棒材 |
| `pvc-insulation.jpg` | Hafiz n | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [3 core cable](https://commons.wikimedia.org/wiki/File:3.core.cable.JPG) |
| `gray-cast-iron.jpg` | Perlit86 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [Cast iron grey](https://commons.wikimedia.org/wiki/File:Cast_iron_grey.jpg)；灰铸铁显微组织示意 |
| `polyurethane.jpg` | Luigi Chiesa | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [Chips TPU con eurocent](https://commons.wikimedia.org/wiki/File:Chips_TPU_con_eurocent.jpg)；TPU 颗粒示意 |

`flint.jpg`、`fiber.jpg` 和 `birch.jpg` 是缩小后的版本；`wood.jpg` 使用来源提供的原尺寸。照片和图标的页面显示可能裁切。Three.js 通过 CDN 加载，见两种工具详情页 import map。

`.github/workflows/pages.yml` 将 `dist/` 发布到 GitHub Pages。发布应先完成数据校验、浏览器检查及审阅；本轮等待审阅后再推送。


## 数控铣床模型说明

新增的立式数控铣床为教学示意：一体式 C 形床身、X/Y/Z 十字滑台与 Z 轴主轴箱；省略防护罩和自动换刀装置。导程 10 mm/转、同步带轮 18:27 及尺寸均是示意。加工动画只画槽迹，不模拟切削或安全操作。工件和立铣刀是道具，不计入 22 类零件或未展开组件。新增照片已经缩小，署名和许可见上表与材料页。


## 工具介绍视频

手捻钻和电钻的已审核 1080p 无声视频与封面保存在 `dist/videos/`；页面以浏览器原生播放器加载，手动播放、不自动播放。视频源放在 `video/shared/`、`video/hand-drill/` 和 `video/electric-drill/`。字体 Noto Sans SC、IBM Plex Mono 均为 SIL OFL 1.1，字体文件及各自许可保存在 `video/shared/assets/fonts/`；共享资源复制到项目内的副本由 `.gitignore` 忽略。GSAP 3.15.0 运行时不入库，许可说明见 `video/shared/assets/vendor/gsap-license.txt`；three.js 及许可见电钻视频项目的 `assets/vendor/`。

要重新渲染，在仓库根目录运行下面的命令；需要 Node.js 22+、FFmpeg 和可由 HyperFrames 使用的 Chromium。渲染结果放在视频项目目录，由 `.gitignore` 忽略；发布前另行审核并更新 `dist/videos/`。

```sh
# 安装并准备被忽略的 GSAP 运行时；首次检出后执行一次
npm install --prefix video/shared --no-save --no-package-lock --ignore-scripts gsap@3.15.0
cp video/shared/node_modules/gsap/dist/gsap.min.js video/shared/assets/vendor/gsap.min.js
node video/shared/sync.mjs video/hand-drill
node video/shared/sync.mjs video/electric-drill
node video/hand-drill/scripts/build-data.mjs
node video/hand-drill/scripts/build-scenes.mjs
node video/electric-drill/scripts/build-data.mjs
node video/electric-drill/scripts/build-scenes.mjs
(cd video/hand-drill && npm run render -- --output hand-drill-render.mp4)
(cd video/electric-drill && npm run render -- --output electric-drill-render.mp4)
```

电钻三维传动演示使用网站几何模块生成的 `assets/bevel-view.bundle.js`；修改网站齿轮几何后须按 `video/electric-drill/README.md` 的步骤使用 esbuild 重新生成该 bundle。

### 车床 V 带材料图片
- 丁苯橡胶与炭黑配混料照片：[Vis M](https://commons.wikimedia.org/wiki/File:Compounded_SBR-carbon_black_masterbatch.jpg)，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，使用缩小图；是材料示例，不是特定皮带的实拍。
- 聚酯缝纫线照片：© Alice Wiegand / [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)（via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:N%C3%A4hgarnrolle.jpg)），使用缩小图；并非工业带线绳实拍。
- V 带材料采用 [Gates Delta 工业 V 带资料](https://www.gates.com/content/dam/documents-library/brochures/gates-emea-delta-range-brochure-en.pdf)中 SBR 带体及聚酯抗拉线绳作为示例，不代表模型对应某一带型。

- 丁腈橡胶原料照片：[Cjp24，CC BY-SA 3.0](https://commons.wikimedia.org/wiki/File:NBR_balles.jpg)，[许可](https://creativecommons.org/licenses/by-sa/3.0/)；图为原料示例。

- 耐火砖照片：[Richard Webb，CC BY-SA 2.0](https://commons.wikimedia.org/wiki/File:Fire_bricks_-_geograph.org.uk_-_188503.jpg)，[许可](https://creativecommons.org/licenses/by-sa/2.0/)。
- 陶瓷纤维保温毯照片：[Achim Hering，CC BY 3.0](https://commons.wikimedia.org/wiki/File:50mm_thick_ceramic_fibre_roll.jpg)，[许可](https://creativecommons.org/licenses/by/3.0/)。
- 镍铬电热合金示例照片：[Stepan Drunks，CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Nichrome_wire_heating_element.jpg)，[许可](https://creativecommons.org/licenses/by-sa/4.0/)。

### 计算与通信工具材料图片

下表链接指向 Wikimedia Commons 原图页。站内图片均等比缩小，仅作材料示例。

| 材料与原图 | 文件 | 作者 | 许可 |
|---|---|---|---|
| [硅](https://commons.wikimedia.org/wiki/File:SiliconCroda.jpg) | `silicon.jpg` | Enricoros | [公有领域](https://creativecommons.org/publicdomain/mark/1.0/) |
| [铝合金](https://commons.wikimedia.org/wiki/File:Aluminium.jpg) | `alloy.jpg` | Jurii | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| [电路板基材](https://commons.wikimedia.org/wiki/File:Pcb.jpg) | `pcb.jpg` | Humanoc | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [焊锡](https://commons.wikimedia.org/wiki/File:Solder_on_spool.jpeg) | `solder.jpg` | Wikideas1 | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [导热硅脂](https://commons.wikimedia.org/wiki/File:Thermal_grease.jpg) | `paste.jpg` | Audriusa（据文件页推定） | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [盖板玻璃](https://commons.wikimedia.org/wiki/File:Smartphone_cracked_screen.jpg) | `glass.jpg` | Sygmoral | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [锂离子电芯材料](https://commons.wikimedia.org/wiki/File:Lipolybattery.jpg) | `cell.jpg` | Kristoferb | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [钕铁硼磁体](https://commons.wikimedia.org/wiki/File:Big_neodymium_magnet.jpg) | `magnet.jpg` | Saimon (Researcher) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [硅橡胶](https://commons.wikimedia.org/wiki/File:Silicone_rubber_keypad_example_1.jpg) | `silicone.jpg` | John Peter Hall | [公有领域](https://creativecommons.org/publicdomain/mark/1.0/) |
