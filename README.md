# 工具图谱 · 钻孔篇

从手捻钻出发，探索工具、零件、材料、制作工具和演化关系。网站是静态页面；结构参考 Terraria Wiki 的分类与物品页，文字及 SVG 示意图由本项目编写，不使用该站的图片或正文。

## 本地预览

在项目根目录运行 `python3 -m http.server 8733 --directory dist`，访问 `http://127.0.0.1:8733/`。主要页面：

- `/`：分类首页
- `/tools/`、`/tools/hand-drill/`：工具列表与手捻钻详情
- `/parts/`、`/parts/<id>/`：零件列表与详情
- `/materials/`、`/materials/<id>/`：材料列表与详情
- `/makers/`、`/makers/<id>/`：制作工具列表与详情
- `/evolution/`：钻孔工具演化示意图

使用支持 ES modules、import maps 和 WebGL 的现代浏览器。各页面是独立的静态 `index.html`，不需要后端或账号；不要直接以 `file://` 打开。照片在本地，手捻钻 3D 通过 jsDelivr 的 import map 加载 Three.js 0.170.0，故 3D 需要网络连接；CDN 不可用时，其余数据仍可阅读。

GitHub Pages 项目站运行在 `/tool-atlas/` 子路径下。要本地模拟，可在临时预览父目录创建 `tool-atlas` 文件夹并复制 `dist/` 的内容，从父目录启动静态服务器，再访问 `http://127.0.0.1:端口/tool-atlas/`。站内引用均为相对路径；外部文献、授权及 CDN 为外部链接。

## 数据与页面

- `dist/data/catalog.js`：工具、时代、功能泳道、关系类型和来源；时代等宽，不是按年份比例绘制。
- `dist/data/hand-drill.js`：手捻钻信息、零件 ID、可选材料 ID、步骤和史实依据。
- `dist/data/parts.js`：零件及材料 ID、制作工具 ID、工艺和数量；`materials.js` 和 `makers.js` 分别定义材料和制作工具。
- `dist/data/graph.js`：验证 ID 和来源，提供反向查询。各页“用于”根据正向引用计算；缺失或重复 ID 会报错，不会静默忽略。
- `dist/models/hand-drill.js`、`dist/app.js`：交互 3D、标注、柔和阴影和工具详情。模型不对应特定出土整件，孔深为示意；手掌不计入零件。
- `dist/entity.js`、`dist/ui.js`：列表页、零件页、材料页和制作工具页的公共渲染与导航。
- `dist/icons/encyclopedia.svg`、`dist/icons/drills.svg`：项目绘制的扁平示意图；`dist/images/` 中是本地照片。

新增或修改数据后，运行 `npm run generate` 生成分类页和零件 / 材料 / 制作工具详情页，再运行 `npm test` 检查静态页面、相对路径和引用完整性。生成器与测试使用 Node.js 内置功能，不需要安装第三方依赖。工具详情和三维模型需要单独实现；本轮未制作电钻详情。

## 证据边界

工具与部件的结构和配方有明确“复原示意”标记；不能把教学模型直接当作出土器物或安全制作手册。演化图实线用于有直接来源的关系，虚线是功能或结构关联的推测。本版七条关系均未核实到直接来源，因而均为虚线；工具本身的来源不等于关系来源。

## 图片署名和授权

所有照片均存于 `dist/images/`；页面显示时可能裁切。来源和许可链接也列在对应材料详情页。

| 文件 | 作者或来源 | 授权 | 原图 |
| --- | --- | --- | --- |
| `flint.jpg` | Andreas Trepte, www.avi-fauna.info | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) | [Flintstone.jpg](https://commons.wikimedia.org/wiki/File:Flintstone.jpg) |
| `wood.jpg` | 佚名；耶鲁大学美术馆 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | [Wooden Stick with Inscription](https://commons.wikimedia.org/wiki/File:Wooden_Stick_with_Inscription_-_YDEA_-_51811.jpg) |
| `fiber.jpg` | Aamiri77 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Flax fibers.JPG](https://commons.wikimedia.org/wiki/File:Flax_fibers.JPG) |
| `birch.jpg` | WiseMan42 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | [Birch bark from Denmark.jpg](https://commons.wikimedia.org/wiki/File:Birch_bark_from_Denmark.jpg) |

`flint.jpg`、`fiber.jpg` 和 `birch.jpg` 是缩小后的版本；`wood.jpg` 使用来源提供的原尺寸。照片和图标的页面显示可能裁切。Three.js 通过 CDN 加载，见手捻钻页面 import map。

`.github/workflows/pages.yml` 将 `dist/` 发布到 GitHub Pages。发布应先完成数据校验、浏览器检查及审阅；本轮等待审阅后再推送。
