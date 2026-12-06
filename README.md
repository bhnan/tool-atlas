# 工具图谱 · 钻孔篇

## 本地预览

在项目根目录运行 `python3 -m http.server 8733 --directory dist`，然后用浏览器访问：

- 图鉴总图：`http://127.0.0.1:8733/`
- 手捻钻：`http://127.0.0.1:8733/tools/hand-drill/`
- 材料图鉴：`http://127.0.0.1:8733/materials/`

站点是静态文件，每页有独立路径，不需要后端或账号。不要通过 `file://` 打开，因为页面使用 ES modules。图片在本地；手捻钻 3D 通过 jsDelivr import map 加载 Three.js 0.170.0，需要网络和支持 WebGL 的浏览器。部署时将 `dist/` 作为站点根目录，并保留目录中的 `index.html`；本次未部署。

## 结构

- `dist/data/catalog.js`：时代、泳道、工具、关联前项、状态、图标及来源。六个时代是等宽的整理分段，不是按年份的比例尺。
- `dist/data/hand-drill.js`：手捻钻的材料、来源、步骤与部件数据。材料有 `usedIn`，用作材料图鉴的纯文本用途。
- `dist/models/hand-drill.js`：手捻钻 3D 模型和交互；演示用手不计入零件数量。
- `dist/index.html`、`dist/atlas.js`、`dist/atlas.css`：图鉴总图和材料页的公共样式。总图的 8 个节点中只有手捻钻可进入；其他均为规划状态。
- `dist/materials/index.html`、`dist/materials.js`：从已完成工具的数据聚合材料并合并同 ID 材料的用途。材料卡没有详情入口，署名、授权和原图链接可查。
- `dist/tools/hand-drill/index.html`、`dist/app.js`、`dist/style.css`：工具详情页、通用展示与交互。
- `dist/icons/drills.svg`：本项目的概念示意图标；`dist/images/*.jpg`：本地 Wikimedia Commons 照片，版权和来源见材料数据及页面。

## 证据边界

实线只用于有直接来源的关系，虚线是功能或结构关联的推测；本版七条连线均为推测，不能当作已证明的直接祖先链。`relationSource` 记录直接关系依据，与工具条目来源分开；缺少直接依据时不得标为实线。台钻分支参考装在支架上的齿轮手钻馆藏，只说明结构关联。早期工具的时代及构造也需以各自来源和研究条件为准。详情页模型与孔深为教学示意，不对应特定出土整件，也不是物理仿真。

## 后续扩展

当前只有钻孔一条泳道。新增工具前先补充来源和数据；已完成工具提供独立详情目录，以及对应数据与 3D 模型。现有 3D 控制是针对钻孔的模板，不应假定直接适用于其他功能的所有工具。电钻本轮未开工。

## 图片署名和授权

所有照片均存于 `dist/images/`；页面显示时可能裁切。图鉴来源和许可链接也直接列在对应卡片下。

| 文件 | 作者或来源 | 授权 | 原图 |
| --- | --- | --- | --- |
| `flint.jpg` | Andreas Trepte, www.avi-fauna.info | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) | [Flintstone.jpg](https://commons.wikimedia.org/wiki/File:Flintstone.jpg) |
| `wood.jpg` | 佚名；耶鲁大学美术馆 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | [Wooden Stick with Inscription](https://commons.wikimedia.org/wiki/File:Wooden_Stick_with_Inscription_-_YDEA_-_51811.jpg) |
| `fiber.jpg` | Aamiri77 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Flax fibers.JPG](https://commons.wikimedia.org/wiki/File:Flax_fibers.JPG) |
| `birch.jpg` | WiseMan42 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | [Birch bark from Denmark.jpg](https://commons.wikimedia.org/wiki/File:Birch_bark_from_Denmark.jpg) |

`flint.jpg`、`fiber.jpg` 和 `birch.jpg` 是缩小后的版本；`wood.jpg` 使用来源提供的原尺寸。图标为本项目的示意图。Three.js 通过 jsDelivr CDN 加载，见 `dist/tools/hand-drill/index.html` 的 import map。

预备的 `.github/workflows/pages.yml` 会将 `dist/` 部署到 GitHub Pages。仓库发布前还需完成历史及隐私扫描、人工审阅和 Pages 的源设置；准备工作流不代表已经发布。

## 子路径验证

GitHub Pages 项目站计划运行在 `/tool-atlas/` 子路径下。验证时可在临时预览父目录中创建 `tool-atlas` 文件夹并复制 `dist/` 内容，从父目录启动静态服务器，再访问 `http://127.0.0.1:端口/tool-atlas/`。站内页面和资源使用相对路径；外部文献、图片来源、授权及 Three.js CDN 使用外部链接。
