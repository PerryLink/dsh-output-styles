# dsh-output-styles

> 実行時にモデルの出力スタイルを切り替え——`/style concise` を一度実行するだけで、以降の返信をすべて簡潔に保ちます。

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-output-styles
```

> コミュニティ製プラグインであり、DeepSeek 公式とは無関係です。正規リポジトリ：`PerryLink/dsh-output-styles`（Gitee ミラーあり）。

![dsh-output-styles 実機スクリーンショット：DSH Web UI で /style を入力して開いたスタイルピッカー（オフと 6 種類の組み込みスタイルを表示）](docs/assets/dsh-output-styles-style-picker-2026-12-13.png)

*実機キャプチャ（2026-12-13、DSH `dsh-v0.3.0-rc.1`）：ライブセッションで `/style` を入力すると `popupSelect` ピッカーが開き、`concise` が選択された状態になります。*

### インストール直後に試す最初の一言

> `/style` を入力して出力スタイルピッカーを開くか、`/style concise` を直接実行して現在のセッションを簡潔モードに切り替えます。

## 概要

`dsh-output-styles` は、DeepSeek Harness 向けに Claude Code の `outputStyles` ワークフローを実現するプラグインです。出力スタイルを通常の Markdown ファイルとして定義でき、6 種類の組み込みプリセットを搭載。`/style` コマンドと Web ピッカーからセッション単位で永続的に切り替え、システムプロンプト構築時に自動注入するほか、`output.render.*` プレゼンターレジストリと `/transcript` セッションエクスポートコマンドも提供します。

## クイックスタート

1. 対象プロファイルにプラグインをインストールします：

```sh
dsh plugin --profile web add dsh-output-styles
```

2. 対象の DSH プロファイルを再起動します。
3. セッション入力欄で `/style` を実行して Web ピッカーを開くか、`/style concise` を入力して現在のセッションのスタイルを切り替えます。

## 主な機能

- **6 種類の組み込みスタイル + Markdown カスタム拡張**：`concise`、`explanatory`、`formal`、`learning`、`proactive`、`step-by-step` を標準搭載し、`stylesDir` 配下のカスタム `.md` ファイルをホットリロードできます。
- **セッション単位の永続化とシステムプロンプト注入**：選択状態は `output_style` ストレージドメインに保存され、`systemPrompt.section()`（デフォルト順序 `90`）経由で各リクエスト時に自動注入されるため、他セッションには影響しません。
- **プレゼンターレジストリと条件ルール**：`output.render.*` によるカスタムレンダラー登録と `rules` 条件マッチングに対応。`defaultStyle` と `rules` は Web 設定から動的に即時反映できます。
- **互換モードとトランスクリプト出力**：従来の JSON スタイル設定を読み込む `compatJson: true` に対応し、`/transcript` で Markdown / HTML 形式のエクスポートが可能です（`--save` のディスク保存には承認ゲートが動作します）。

## 動作の仕組み

![dsh-output-styles ワークフロー：stylesDir から組み込み・カスタム Markdown スタイルを読み込み、/style で output_style に保存し、systemPrompt.section で順次注入](docs/assets/dsh-output-styles-flow-v5-light.svg)

起動時に組み込みスタイルと `stylesDir` 内の Markdown ファイルを読み込み、`watchStyles` が有効なら変更を監視します。セッションで `/style` を選ぶと状態が `output_style` ストレージドメインに記録され、以降のターンでは `sectionOrder` の順に従ってシステムプロンプトへ自動注入されます。

## コマンド・ツール・UI

| エントリー | 種別 | 説明 |
|---|---|---|
| `/style` | スラッシュコマンド + Web `popupSelect` | スタイルピッカーを開くか、指定スタイルへの切り替え / デフォルト解除を行う |
| `/transcript` | スラッシュコマンド | 現在のセッションを Markdown または HTML に出力（`--save` 保存時は要承認） |
| `output.render.*` | プレゼンターレジストリ | ルールに応じてカスタム出力プレゼンターを登録・振り分け |

## 設定

代表的な 8 つの設定キーを以下に示します。全 11 キーの詳細・型・デフォルト値は [docs/configuration.md](docs/configuration.md) を参照してください。

| 設定キー | 型 | デフォルト | 説明 |
|---|---|---|---|
| `stylesDir` | `string` | `".dsh/styles"` | カスタム Markdown スタイルファイルの配置ディレクトリ |
| `maxStyleChars` | `number` | `8000` | 1 スタイルあたりシステムプロンプトへ注入する最大文字数 |
| `defaultStyle` | `string` | `""` | 新規セッションのデフォルトスタイル名（Web 設定で即時変更可） |
| `compatJson` | `boolean` | `true` | 従来の JSON 形式スタイル設定との互換読み込みを有効化 |
| `sectionOrder` | `number` | `90` | `systemPrompt.section()` 注入時の並び順ウェイト |
| `includeBuiltins` | `boolean` | `true` | 6 種類の組み込み出力スタイルを読み込むか |
| `watchStyles` | `boolean` | `true` | `stylesDir` のファイル変更を監視して自動リロードするか |
| `rules` | `object[]` | `[]` | 条件に応じてプレゼンターやスタイルを適用するルール一覧（Web 即時変更可） |

## セキュリティ境界・権限・既知の制限

- **宣言権限**：`fs:read`、`fs:write`、`fs:watch`、`storage:read`、`storage:write`、`settings:read`。
- **承認ゲート**：`/transcript --save` でファイルへ書き込む前に必ずユーザー承認を求め、意図しない書き込みを防止します。
- **文字数上限による切り詰め**：`maxStyleChars` を超えるカスタムスタイルはコンテキスト予算保護のため自動的に切り詰められます。

## 互換性

DSH `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` および PTC デフォルトモード対応）· Node `^24.22.3 || >=26.13.1` · プロトコル `harness-profile` · ライセンス `Apache-2.0` · 最終検証 `dsh-v0.4.1-alpha.1`（2026-12-29）

## 拡張と応用

- **チーム向けスタイルテンプレート**：`stylesDir` に `<name>.md` を追加し `watchStyles: true` と併用すれば、再起動なしで `/style` ピッカーから即時利用できます。
- **デフォルトスタイルとルールの動的調整**：Web 設定画面から `defaultStyle` や `rules` を変更すると即座に反映されるため、プロジェクトや役割に応じた出力トーンの切り替えに最適です。

## FAQ

**Q：`/style` を切り替えると過去のメッセージにも影響しますか？**
いいえ。スタイル指示は切り替え後のシステムプロンプト構築時のみ適用され、履歴メッセージは変更されません。

**Q：モデルのデフォルト出力スタイルに戻すには？**
セッションで `/style` を入力し「オフ（デフォルト）」を選択すると、現在のセッションの `output_style` 上書きが解除されます。

## エコシステムと相互運用

`dsh-output-styles` は PerryLink DSH プラグインファミリーの一員であり、`dsh-composer-history` や `dsh-translate` などと組み合わせて日常の操作体験を高められます。全プラグイン一覧は [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

```sh
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスのもとで公開されています。
