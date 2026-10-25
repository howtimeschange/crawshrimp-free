# 抓虾 crawshrimp-free

**[访问抓虾 Harness 官网 · 查看介绍与下载](https://harness.crawshrimp.com/)**

通用网页自动化桌面底座的免费版。它保留抓虾最新底座能力，并内置一组脱敏示例适配器，方便体验安装、登录态复用、页面脚本注入、Excel 导出和 SDK 开发流程。

> 免费版只包含脱敏示例脚本。完整业务自动化脚本、内部页面探测记录、模板和专项回归不包含在此仓库。

## 合作交流与赞助

欢迎联系作者，交流网页自动化、适配器开发与电商运营场景，探讨流程定制和项目合作，或赞助支持免费版持续维护。

使用微信扫描下方二维码添加作者，备注「抓虾免费版 + 合作 / 交流 / 赞助」。

<a href="https://crawshrimp.com/wechat-qr.jpg">
  <img src="https://crawshrimp.com/wechat-qr.jpg" alt="抓虾免费版作者的微信联系二维码，用于合作交流与赞助联系" width="280" />
</a>

## 免费版和完整版的区别

| 项目 | 免费版 | 完整版 |
|------|--------|--------|
| 底座代码 | 同步到 v1.4.6 | 持续开发 |
| 内置适配器 | 每个平台 1 个脱敏页面快照脚本 | 各平台完整业务脚本 |
| 私有云盘/图包类流程 | 不包含脚本 | 包含完整链路 |
| 页面探测/模板/专项测试 | 已移除内部业务资料 | 内部开发使用 |
| SDK 文档 | 保留最新 adapter 开发文档 | 保留最新 adapter 开发文档 |

## 内置脱敏适配器

| 适配器 | 平台 | 免费版脚本 |
|--------|------|------------|
| `temu` | Temu 卖家后台 | 页面快照导出 |
| `shopee-plus-v2` | Shopee 卖家后台 | 页面快照导出 |
| `shopee-webchat-bulk-reply` | Shopee 聊聊 | 页面快照导出 |
| `lazada-plus-v1` | Lazada Seller Center | 页面快照导出 |
| `shein-helper` | SHEIN | 页面快照导出 |
| `jd` | 京东商家后台 | 页面快照导出 |
| `shenhui-new-arrival` | 图包工具示例站点 | 页面快照导出 |

这些脚本只读取当前页面可见表格或列表文本，并导出 Excel；它们用于展示适配器结构，不包含平台业务操作逻辑。

## 快速开始

### 从源码启动

```bash
git clone https://github.com/howtimeschange/crawshrimp-free
cd crawshrimp-free

python3 -m venv venv
source venv/bin/activate
pip install -r core/requirements.txt

cd app && npm install && cd ..
```

启动带 CDP 的 Chrome：

```bash
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
  --remote-debugging-port=9222 \
  --user-data-dir=/tmp/chrome-crawshrimp
```

启动应用：

```bash
bash dev.sh
# 另开终端
cd app && npm run dev
```

## 写适配器

SDK 文档在 [sdk/ADAPTER_GUIDE.md](sdk/ADAPTER_GUIDE.md)。推荐从 [sdk/template](sdk/template) 开始：

```bash
cp -R sdk/template my-adapter
```

开发期建议用 link 模式安装，这样运行时直接读取你正在编辑的目录：

```bash
curl -X POST http://127.0.0.1:18765/adapters/install \
  -H 'Content-Type: application/json' \
  -d '{"path": "/absolute/path/to/my-adapter", "install_mode": "link"}'
```

## 构建

```bash
cd app
npm run build
```

GitHub Actions 会在 `main` 分支构建桌面包，并发布到本仓库的 `desktop-latest` release。

## License

MIT
