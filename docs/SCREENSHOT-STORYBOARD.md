# dsh-output-styles 截图与视觉资产分镜脚本

## 既有资产清单（保留不动）

- `docs/assets/dsh-output-styles-style-picker-2026-12-13.png`：DSH Web UI 真实截图（输入框执行 `/style` 打开 `popupSelect` 选择器，展示关闭与 6 种内置风格，当前选中 `concise`）。
- `docs/assets/dsh-output-styles-flow-v5-light.svg`：工作原理流程图（`stylesDir` 加载内置与自定义 Markdown 风格 -> `/style` 写入 `output_style` 存储域 -> `systemPrompt.section` 按序注入）。
- `docs/social-preview.png`：仓库社交预览图。

## 补拍 / 迭代建议分镜（1440×900，脱敏环境）

1. **镜 1：`/style` 实时选择器（主图）**
   - 画面：DSH Web UI 会话输入框输入 `/style`，弹出 `popupSelect` 列表，清晰可见「关闭（默认）」与 `concise`、`explanatory`、`formal`、`learning`、`proactive`、`step-by-step`。
   - 脱敏检查：无个人路径、无真实用户名、无外网令牌。
2. **镜 2：切换风格前后对比**
   - 画面：同一问题在默认风格与 `/style concise` 下的回复长度与结构对比，直观体现系统提示词注入效果。
3. **镜 3：Web 设置面板热改与 `/transcript --save` 审批弹窗**
   - 画面：设置面板展示 `defaultStyle`、`stylesDir`、`watchStyles`、`rules` 配置项，或展示 `/transcript --save` 落盘前触发的用户审批门禁卡片。
