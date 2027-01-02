# dsh-output-styles

> 在執行時期切換模型的輸出風格——一次 `/style concise`，之後每則回覆都簡潔。

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-output-styles
```

> 社群外掛，與 DeepSeek 官方無關。唯一上游倉庫：`PerryLink/dsh-output-styles`（另提供 Gitee 鏡像）。

![dsh-output-styles 實機截圖：在 DSH Web UI 中輸入 /style 開啟的風格選擇器，列出關閉與六種內建輸出風格](docs/assets/dsh-output-styles-style-picker-2026-12-13.png)

*實機截圖（2026-12-13，DSH `dsh-v0.3.0-rc.1`）：在實際工作階段輸入框執行 `/style` 開啟 `popupSelect` 選擇器，目前選中 `concise`。*

### 裝完後第一句試試

> 輸入 `/style` 開啟輸出風格選擇器，或直接輸入 `/style concise` 將目前工作階段切換為簡潔回覆模式。

## 簡介

`dsh-output-styles` 是 DeepSeek Harness 上的 Claude Code `outputStyles` 等價實作。它將模型輸出風格定義為一般 Markdown 檔案，內建 6 種開箱即用的風格，透過 `/style` 指令與 Web 選擇器依工作階段持久化切換，並在每次組裝系統提示詞時自動注入，同時提供 `output.render.*` 呈現註冊表與 `/transcript` 工作階段匯出指令。

## 快速上手

1. 將外掛安裝至目標 profile：

```sh
dsh plugin --profile web add dsh-output-styles
```

2. 重新啟動對應的 DSH profile。
3. 在工作階段輸入框中輸入 `/style` 開啟 Web 選擇器，或直接輸入 `/style concise` 切換目前工作階段風格。

## 核心能力

- **6 種內建風格 + Markdown 自訂擴充**：開箱提供 `concise`、`explanatory`、`formal`、`learning`、`proactive`、`step-by-step`，並支援監聽 `stylesDir` 目錄下的自訂 `.md` 風格檔案熱更新。
- **依工作階段持久化與系統提示注入**：風格選擇寫入 `output_style` 儲存域，透過 `systemPrompt.section()`（預設排序 `90`）在每次請求組裝時注入，不影響其他工作階段。
- **呈現註冊表與條件規則**：支援 `output.render.*` 呈現器註冊與 `rules` 規則比對；`defaultStyle` 與 `rules` 支援在 Web 設定面板中動態熱改（volatile）。
- **相容與工作階段匯出**：支援 `compatJson: true` 相容設定讀取，並提供 `/transcript` 指令匯出 Markdown / HTML 工作階段紀錄（`--save` 寫入磁碟前須經審批門禁）。

## 工作原理

![dsh-output-styles 工作流程：stylesDir 載入內建與自訂 Markdown 風格，/style 寫入 output_style 儲存域，systemPrompt.section 依序注入提示詞](docs/assets/dsh-output-styles-flow-v5-light.svg)

外掛啟動時會載入內建與 `stylesDir` 中的 Markdown 風格，並在 `watchStyles` 開啟時監聽變動；當使用者在工作階段中執行 `/style` 選擇風格後，狀態會儲存在 `output_style` 儲存域，後續每輪對話於提示詞組裝階段依 `sectionOrder` 自動併入對應風格指令。

## 指令、工具與介面

| 入口 | 類型 | 作用說明 |
|---|---|---|
| `/style` | 斜線指令 + Web `popupSelect` | 開啟風格選擇器或直接切換至指定風格 / 關閉預設風格 |
| `/transcript` | 斜線指令 | 將目前工作階段匯出為 Markdown 或 HTML；使用 `--save` 寫入磁碟時須經審批 |
| `output.render.*` | 呈現註冊表 | 依規則註冊並分派自訂輸出呈現器 |

## 設定

以下列出最常用的 8 個核心設定鍵；全部 11 個設定鍵、類型與預設值見 [docs/configuration.md](docs/configuration.md)。

| 設定鍵 | 類型 | 預設值 | 說明 |
|---|---|---|---|
| `stylesDir` | `string` | `".dsh/styles"` | 自訂 Markdown 風格檔案所在目錄 |
| `maxStyleChars` | `number` | `8000` | 單一風格正文注入系統提示詞的最大字元數 |
| `defaultStyle` | `string` | `""` | 新工作階段預設啟用的風格名稱（支援 Web 熱改） |
| `compatJson` | `boolean` | `true` | 是否相容讀取傳統 JSON 格式風格設定 |
| `sectionOrder` | `number` | `90` | 注入 `systemPrompt.section()` 時的排序權重 |
| `includeBuiltins` | `boolean` | `true` | 是否載入 6 種內建輸出風格 |
| `watchStyles` | `boolean` | `true` | 是否監聽 `stylesDir` 檔案變動並自動重載 |
| `rules` | `object[]` | `[]` | 依條件比對呈現器或風格的規則清單（支援 Web 熱改） |

## 安全邊界、權限與已知限制

- **宣告權限**：`fs:read`、`fs:write`、`fs:watch`、`storage:read`、`storage:write`、`settings:read`。
- **審批門禁**：`/transcript --save` 寫入磁碟檔案前必須經過使用者審批，避免未授權寫入。
- **字元上限截斷**：超過 `maxStyleChars` 的自訂風格檔案會被截斷，以保護上下文預算。

## 相容性

DSH `>=0.4.0-rc.1 <0.5.0-0`（已對齊 `0.4.1-alpha.1` 與 PTC 預設模式）· Node `^24.22.3 || >=26.13.1` · 協定 `harness-profile` · 授權 `Apache-2.0` · 最近核驗 `dsh-v0.4.1-alpha.1`（2026-12-29）

## 擴充與進階

- **撰寫團隊風格範本**：在 `stylesDir` 下新增 `<name>.md` 並搭配 `watchStyles: true`，儲存後無需重啟即可於 `/style` 選擇器中生效。
- **動態熱調預設風格與規則**：於 Web 設定面板修改 `defaultStyle` 或 `rules` 會立即生效，適合依專案或角色快速切換輸出基調。

## FAQ

**Q：切換 `/style` 會影響歷史已經產生的訊息嗎？**
不會。風格指令只會在切換之後的系統提示詞組裝階段生效，歷史訊息保持原樣。

**Q：如何恢復模型預設輸出風格？**
在工作階段輸入 `/style` 並選擇「關閉（預設）」，即可清除目前工作階段的 `output_style` 覆寫。

## 生態與互操作

`dsh-output-styles` 是 PerryLink DSH 外掛家族成員，可與 `dsh-composer-history`、`dsh-translate` 等外掛搭配最佳化日常互動體驗。完整外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權

```sh
pnpm install
pnpm run check
```

採用 [Apache-2.0](LICENSE) 授權條款開源。
