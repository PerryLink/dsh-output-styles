# dsh-output-styles

在运行时切换模型的输出风格——一次 `/style concise`，之后每条回复都简洁。

![dsh-output-styles 真实截图：DSH Web UI 中输入 /style 打开的样式选择器](assets/dsh-output-styles-style-picker-2026-12-13.png)

## 一句话能做什么

将模型输出风格定义为普通 Markdown 文件，内置 6 种开箱即用的风格（`concise`、`explanatory`、`formal`、`learning`、`proactive`、`step-by-step`），通过 `/style` 斜杠命令与 Web `popupSelect` 选择器按会话持久化切换，并在每次系统提示词组装时自动注入，同时提供 `output.render.*` 呈现注册表与 `/transcript` 会话导出命令。

## 装完后第一句试试

- 输入 `/style` 打开风格选择器，实时查看并切换当前会话的输出风格。
- 输入 `/style concise` 直接将当前会话切换为简洁回复模式。
- 输入 `/transcript` 将当前会话导出为 Markdown 或 HTML（`--save` 落盘时自动触发审批门禁）。

## 核心特性

- **6 种内置风格 + 自定义 Markdown 热重载**：支持监听 `stylesDir`（默认 `.dsh/styles`）中的 `.md` 文件变更，无需重启即可生效。
- **按会话持久化隔离**：风格状态保存在 `output_style` 存储域，通过 `systemPrompt.section()`（默认排序 `90`）按序注入，互不干扰其他会话。
- **呈现注册表与热改规则**：支持 `output.render.*` 呈现器注册与 `rules` 条件规则匹配，`defaultStyle` 与 `rules` 可在 Web 设置面板中动态热改。
- **安全与上下文边界**：超出 `maxStyleChars`（默认 `8000`）的自定义风格会被截断保护上下文预算；`/transcript --save` 写入磁盘前须经用户审批。

## 安装命令

```sh
dsh plugin --profile web add dsh-output-styles
```

## 常用配置项

| 配置键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `stylesDir` | `string` | `".dsh/styles"` | 自定义 Markdown 风格文件目录 |
| `maxStyleChars` | `number` | `8000` | 单个风格注入系统提示词的最大字符数 |
| `defaultStyle` | `string` | `""` | 新会话默认风格名称（支持 Web 热改） |
| `compatJson` | `boolean` | `true` | 是否兼容读取传统 JSON 格式风格配置 |
| `sectionOrder` | `number` | `90` | `systemPrompt.section()` 注入排序权重 |
| `includeBuiltins` | `boolean` | `true` | 是否加载 6 种内置输出风格 |
| `watchStyles` | `boolean` | `true` | 是否监听 `stylesDir` 变更并自动重载 |
| `rules` | `object[]` | `[]` | 按条件匹配呈现器或风格的规则列表（支持 Web 热改） |

完整 11 个配置键说明见 `docs/configuration.md`，开源许可证为 Apache-2.0。
