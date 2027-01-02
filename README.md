# dsh-output-styles

> 在运行时切换模型的输出风格——一次 `/style concise`，之后每条回复都简洁。

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-output-styles?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-output-styles) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-output-styles/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-output-styles/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-output-styles?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-output-styles) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-output-styles?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-output-styles?ref=badge)

```sh
dsh plugin --profile web add dsh-output-styles
```

> 社区插件，与 DeepSeek 官方无关。唯一上游仓库：[PerryLink/dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)（[Gitee 镜像](https://gitee.com/perrylink/dsh-output-styles)）。

![dsh-output-styles 真实截图：DSH Web UI 中输入 /style 打开的样式选择器，列出关闭与六种内置输出风格](docs/assets/dsh-output-styles-style-picker-2026-12-13.png)

*真实截图（2026-12-13，DSH `dsh-v0.3.0-rc.1`）：在真实会话输入框输入 `/style` 打开 `popupSelect` 选择器，当前选中 `concise`。*

<!-- automd:npm-downloads -->
> npm 累计下载量：**19,467**（2026-08-14 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-08-14:2026-12-21/dsh-output-styles)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 输入 `/style` 打开输出风格选择器，或直接输入 `/style concise` 切换当前会话为简洁回复模式。

## 简介

`dsh-output-styles` 是 DeepSeek Harness 的 Claude Code `outputStyles` 等价实现。它将模型输出风格定义为普通 Markdown 文件，内置 6 种开箱即用的风格，通过 `/style` 命令与 Web 选择器按会话持久化切换，并在每次系统提示词组装时自动注入，同时提供 `output.render.*` 呈现注册表与 `/transcript` 会话导出命令。

## 快速上手

1. 安装插件到目标 profile：

```sh
dsh plugin --profile web add dsh-output-styles
```

2. 重启对应 DSH profile。
3. 在会话输入框中输入 `/style` 打开 Web 选择器，或直接输入 `/style concise` 切换当前会话风格。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **6 种内置风格 + Markdown 自定义扩展**：开箱提供 `concise`、`explanatory`、`formal`、`learning`、`proactive`、`step-by-step`，并支持监听 `stylesDir` 目录下的自定义 `.md` 风格文件热更新。
- **按会话持久化与系统提示注入**：风格选择写入 `output_style` 存储域，通过 `systemPrompt.section()`（默认排序 `90`）在每次请求组装时注入，不影响其他会话。
- **呈现注册表与条件规则**：支持 `output.render.*` 呈现器注册与 `rules` 规则匹配；`defaultStyle` 与 `rules` 支持在 Web 设置中动态热改（volatile）。
- **兼容与会话导出**：支持 `compatJson: true` 兼容配置读取，并提供 `/transcript` 命令导出 Markdown / HTML 会话记录（`--save` 落盘走审批门禁）。

## 工作原理

![dsh-output-styles 工作流：stylesDir 加载内置与自定义 Markdown 风格，/style 写入 output_style 存储域，systemPrompt.section 按序注入提示词](docs/assets/dsh-output-styles-flow-v5-light.svg)

插件启动时加载内置与 `stylesDir` 中的 Markdown 风格并在 `watchStyles` 开启时监听变更；当用户在会话中执行 `/style` 选择风格后，状态保存在 `output_style` 存储域，后续每轮对话在提示词组装阶段按 `sectionOrder` 自动拼入对应风格指令。

## 命令、工具与界面

| 入口 | 类型 | 作用说明 |
|---|---|---|
| `/style` | 斜杠命令 + Web `popupSelect` | 打开风格选择器或直接切换到指定风格 / 关闭默认风格 |
| `/transcript` | 斜杠命令 | 将当前会话导出为 Markdown 或 HTML；使用 `--save` 落盘时需审批 |
| `output.render.*` | 呈现注册表 | 按规则注册并分发自定义输出呈现器 |

## 配置

以下列出最常用的 8 个核心配置键；全部 11 个配置键、类型与默认值见 [docs/configuration.md](docs/configuration.md)。

| 配置键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `stylesDir` | `string` | `".dsh/styles"` | 自定义 Markdown 风格文件所在目录 |
| `maxStyleChars` | `number` | `8000` | 单个风格正文注入系统提示词的最大字符数 |
| `defaultStyle` | `string` | `""` | 新会话默认启用的风格名称（支持 Web 热改） |
| `compatJson` | `boolean` | `true` | 是否兼容读取传统 JSON 格式风格配置 |
| `sectionOrder` | `number` | `90` | 注入 `systemPrompt.section()` 时的排序权重 |
| `includeBuiltins` | `boolean` | `true` | 是否加载 6 种内置输出风格 |
| `watchStyles` | `boolean` | `true` | 是否监听 `stylesDir` 文件变动并自动重载 |
| `rules` | `object[]` | `[]` | 按条件匹配呈现器或风格的规则列表（支持 Web 热改） |

## 安全边界、权限与已知限制

- **声明权限**：`fs:read`、`fs:write`、`fs:watch`、`storage:read`、`storage:write`、`settings:read`。
- **审批门禁**：`/transcript --save` 写入磁盘文件前必须经过用户审批，避免未授权落盘。
- **字符上限截断**：超出 `maxStyleChars` 的自定义风格文件会被截断以保护上下文预算。

## 兼容性

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已对齐 `0.4.1-alpha.1` 与 PTC 默认模式）· Node `^24.22.3 || >=26.13.1` · 协议 `harness-profile` · 许可证 `Apache-2.0` · 最近核验 `dsh-v0.4.1-alpha.1`（2026-12-29）
<!-- /automd:compat -->

## 扩展与进阶

- **编写团队风格模板**：在 `stylesDir` 下新建 `<name>.md` 并配合 `watchStyles: true`，保存后无需重启即可在 `/style` 选择器中生效。
- **动态热调默认风格与规则**：在 Web 设置面板中修改 `defaultStyle` 或 `rules` 会立即生效，适合按项目或角色快速切换输出基调。

## FAQ

**Q：切换 `/style` 会影响历史已经生成的消息吗？**
不会。风格指令只会在切换之后的系统提示词组装阶段生效，历史消息保持原样。

**Q：如何恢复模型默认输出风格？**
在会话中输入 `/style` 并选择「关闭（默认）」，即可清空当前会话的 `output_style` 覆盖。

## 生态与互操作

`dsh-output-styles` 是 PerryLink DSH 插件家族成员，可与 `dsh-composer-history`、`dsh-translate` 等插件搭配优化日常交互体验。完整 99 个插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
