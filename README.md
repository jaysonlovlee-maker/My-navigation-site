# 我的导航站

个人自用的网址导航首页：亮色壁纸质感、时钟带秒、天气胶囊、胶囊搜索框 + 4 个玻璃小组件，299 个站点按 9 大板块分类，每站配真实 logo 与一句话用途说明。

## 线上版本

- 已发布：https://4mey7p4337t5v.doubao.link/app/app_17kqg99u6cu
- 单文件版（可离线双击打开）：`我的导航站.html`

## 仓库结构

| 文件 | 作用 |
| --- | --- |
| `index.html` | 页面骨架、壁纸与全部样式（内联 CSS） |
| `data-sites.js` | 站点数据：9 大板块、分组、299 个站点（名称 / 链接 / 简介） |
| `data-desc.js` | 卡片第二行的一句话用途说明 + 首字母色块配色 |
| `data-icons.js` | 图标映射：`ICON_BASE` + `ICON_NAMES`，启动时从 CDN 拉取 manifest/dark |
| `app.js` | 交互逻辑：时钟、天气、聚合搜索、实时筛选、最近访问、Dock 导航 |

## 板块顺序

搜索 → 操作系统 → 网络工具 → 技术社区 → 实用工具 → 生活服务 → 影视媒体 → 学习教育 → AI 工具

## 图标说明

图标原图（283 个）存放在线上站点的 `assets/icons/`，文件名规则为 `域名slug-域名md5前6位.真实扩展名`。
仓库受上传能力限制不存二进制，`data-icons.js` 启动时读取 CDN 上的 `manifest.json`（域名 → 文件名）与 `dark.json`（需白底的深色 logo）。
若 `manifest.json` 不可达，卡片会自动回退到站点自身的 `/favicon.ico`，再回退到首字母色块。

## 本地查看

直接用浏览器打开 `index.html` 即可（需与 4 个 js 文件同目录）；也可以用任意静态服务器：

```bash
python -m http.server 8000
```
