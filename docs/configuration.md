# dsh-output-styles 完整配置参考

本页列出 `dsh-output-styles` 的全部 11 个配置键，主 `README.md` 仅展示最高频的 8 个键。标有「Web 可编辑」的键声明为 `volatile()`，可在 Web UI 的 **Plugins → dsh-output-styles** 中实时修改生效。

## 全部配置键（11 个）

| 键 | 默认值 | Web 可编辑 | 含义 |
|---|---|---|---|
| `stylesDir` | `[]` | 否 | 风格库目录列表，相对 cwd 解析；后者覆盖前者，`[]` 表示仅用内置 `styles/` |
| `maxStyleChars` | `4000` | 否 | 风格正文注入预算（≥ 1）；超长正文带标记截断 |
| `defaultStyle` | `''` | 是 | 从未选择过风格的会话默认风格；`''` 表示关闭。不在实时库中的名称会被拒绝 |
| `compatJson` | `true` | 否 | 加载 Claude Code `outputStyles` JSON 条目（单对象或数组） |
| `sectionOrder` | `90` | 否 | 系统提示注入段顺序（`0` = persona，`100–199` = 工具指引） |
| `truncationMarker` | `"\n\n[style truncated]"` | 否 | 正文超长截断时追加的标记 |
| `includeBuiltins` | `true` | 否 | 将包内置 `styles/` 作为最低优先级层 |
| `watchStyles` | `true` | 否 | 磁盘上风格文件变动时自动热重载风格库 |
| `rules` | `[]` | 是 | 按会话/工具渲染规则：`[{ match: { tool?, contentType?, session? }, style, priority? }]` |
| `enableExport` | `true` | 否 | 注册 `/transcript` 命令（Markdown/HTML 导出，`--save` 经审批写盘） |
| `respectCoreOutputStyles` | `true` | 否 | 检测到宿主核心 `outputStyles` 服务时跳过提示词注入，仅保留热切换、渲染规则与导出 |

## Profile 配置示例

```yaml
- insert:
    - id: output-styles
      name: dsh-output-styles
      config:
        defaultStyle: concise
        maxStyleChars: 4000
        rules:
          - match: { tool: bash }
            style: concise
```
