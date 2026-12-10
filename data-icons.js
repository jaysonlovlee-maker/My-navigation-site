/* 图标映射（GitHub 版）
 * 说明：本仓库无法通过 API 上传 283 个二进制图标文件，因此图标统一从站点 CDN 读取：
 *   ICON_BASE 指向已发布站点 app_17kqg99u6cu 的 assets/icons/
 *   manifest.json = host -> 文件名（283 条），dark.json = 深色 logo 需要白色底板（118 条）
 * 若想完全自包含，可保留 .github/workflows/fetch-icons.yml，让 Actions 把图标与映射回写进仓库。
 */
var ICON_BASE = 'https://4mey7p4337t5v.doubao.link/app/app_17kqg99u6cu/assets/icons/';

/* 站点名 -> 特殊图标文件名；__letter__ 表示强制用首字母色块 */
var ICON_NAMES = {
  "纯净下载库": "__letter__",
  "PureTools": "__letter__",
  "酷安桌面版": "coolapk-desktop-d35589.png",
  "图吧工具箱 WinUI3 版": "tuba-winui3-9f4c2a.png",
  "一键重装脚本": "__letter__",
  "InternetTest": "internet-test-3b8e57.png"
};

var ICONS = {};
var DARK = {};

(function () {
  function getJSON(name) {
    try {
      var x = new XMLHttpRequest();
      x.open('GET', ICON_BASE + name, false);
      x.send(null);
      if (x.status === 200) return JSON.parse(x.responseText);
    } catch (e) {}
    return null;
  }
  var m = getJSON('manifest.json');
  if (m) ICONS = m;
  var d = getJSON('dark.json');
  if (d) DARK = d;
})();
