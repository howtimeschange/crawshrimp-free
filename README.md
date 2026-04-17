# 🦐 抓虾 · crawshrimp（免费版）

**通用网页自动化底座** — 安装适配包，点击运行，数据自动导出。

[![GitHub release](https://img.shields.io/github/v/release/howtimeschange/crawshrimp-free?label=latest)](https://github.com/howtimeschange/crawshrimp-free/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> 这是抓虾的**免费版**，内置部分适配包供免费使用。完整版请访问 [crawshrimp.com](https://crawshrimp.com)。

---

## 是什么

crawshrimp 是一个桌面应用**底座**（Electron + Python）。它不做具体的爬虫逻辑，而是提供：

- 🔌 **插件化适配包（Adapter）** — 每个平台一个包，安装即可使用
- 🌐 **CDP 直连浏览器** — 脚本在你已登录的 Chrome 里运行，不需要重新登录
- 💉 **JS 注入执行** — 适配包只写 JS，底座负责注入、分页、超时重试和页面恢复
- 📊 **自动导出** — Excel / JSON 全自动存文件
- 🖥 **Vue 3 GUI** — 平台管理、任务面板、数据预览、设置，开箱即用

### 免费版内置适配包

| 适配包 | 平台 | 功能 |
|--------|------|------|
| `temu` | Temu 卖家后台 | 商品数据 / 售后数据 / 商品评价 / 站点商品 |

> 完整版支持更多平台和功能，详见 [crawshrimp.com](https://crawshrimp.com)。

---

## 快速开始

### 方式一：下载桌面版（推荐）

前往 [crawshrimp.com/download.html](https://crawshrimp.com/download.html) 下载对应平台安装包，**无需安装 Python / Node.js**，开箱即用。

- macOS：下载 `.dmg` 安装后，执行 `xattr -cr "/Applications/抓虾.app"` 解除系统隔离
- Windows：下载 `.exe` 直接安装

使用方式：

1. 下载并安装抓虾
2. 用 `--remote-debugging-port=9222` 参数启动 Chrome
3. 在 Chrome 中登录目标平台
4. 打开抓虾，选择任务运行

### 方式二：从源码启动（开发者）

```bash
git clone https://github.com/howtimeschange/crawshrimp-free
cd crawshrimp-free

# Python 依赖
python3 -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r core/requirements.txt

# 前端依赖
cd app && npm install && cd ..

# 启动
bash dev.sh            # 后端
cd app && npm run dev  # 另开终端，前端
```

---

## 写一个适配包

最小结构：

```
my-adapter/
  manifest.yaml
  my-task.js
```

**manifest.yaml（最简版）**

```yaml
id: my-adapter
name: 我的适配包
version: 1.0.0
entry_url: https://example.com

tasks:
  - id: scrape_data
    name: 抓取数据
    script: my-task.js
    trigger:
      type: manual
    output:
      - type: excel
        filename: "数据_{date}.xlsx"
```

**my-task.js（最简版）**

```js
;(async () => {
  const data = []
  document.querySelectorAll('table tr').forEach(row => {
    const cells = [...row.querySelectorAll('td')].map(td => td.textContent.trim())
    if (cells.length) data.push({ col1: cells[0], col2: cells[1] })
  })
  return { success: true, data, meta: { has_more: false } }
})()
```

详细开发文档见 → **[sdk/ADAPTER_GUIDE.md](sdk/ADAPTER_GUIDE.md)**

---

## License

MIT
