# V0 Token Integration

这批 token 源于 v0.app 分享的《Workspace Console》设计，落地方式如下：

- `web/assets/design/figma.tokens.json` 直接保存设计 token。背景 / 玻璃态 / 品牌色等字段已对齐 v0 的 `--v0-*` 变量：
  - `background.base`、`background.soft` 使用 v0 渐变的深色基准 (`#04070B` / `#05080C`)。
  - 玻璃与面板透明度取自 v0 alpha 阶梯（0.34 / 0.51），对应原稿的磨砂层。
  - 品牌主色改为 v0 的蓝色阶梯（`#0072F5`、`#0062D1`、`rgba(82,174,255,0.2)`），危险提示沿用 `#F87274`。
  - 发光阴影采用新的蓝/洋红比值，强度参数写在 `shadows`。
- `web/src/theme/tokens.ts` 与 Tailwind 配置无需改动，会自动读取 JSON。

如需再次同步 v0 设计：

1. 将分享链接下载到 `.cache/v0-temp`，例如：
   ```bash
   curl -L "https://v0.app/chat/b/<share>?token=<token>" -o .cache/v0-temp/export.html
   ```
2. 抽出 CSS 中的 `--v0-*` 定义：
   ```bash
   python scripts/extract_v0_tokens.py .cache/v0-temp/export.html > .cache/v0-temp/v0_tokens.json
   ```
3. 按照当前映射关系覆盖 `figma.tokens.json`，并运行 `npm run build` 验证。

保持 `figma.tokens.json` 为单一数据源，其他层只通过 `tokens.ts` / Tailwind 获取值，可避免再次被脚手架覆写。 
