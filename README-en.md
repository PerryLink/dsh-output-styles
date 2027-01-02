# dsh-output-styles

> Switch the model's output style at runtime—run `/style concise` once and every subsequent reply stays concise.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-output-styles?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-output-styles) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-output-styles/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-output-styles/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-output-styles?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-output-styles) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-output-styles?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-output-styles?ref=badge)

```sh
dsh plugin --profile web add dsh-output-styles
```

> Community plugin, unaffiliated with DeepSeek. Canonical repository: [PerryLink/dsh-output-styles](https://github.com/PerryLink/dsh-output-styles) ([Gitee mirror](https://gitee.com/perrylink/dsh-output-styles)).

![dsh-output-styles real screenshot: /style picker opened in DSH Web UI listing Off and six built-in output styles](docs/assets/dsh-output-styles-style-picker-2026-12-13.png)

*Real capture (2026-12-13, DSH `dsh-v0.3.0-rc.1`): typing `/style` in a live session opens the `popupSelect` picker with `concise` active.*

<!-- automd:npm-downloads -->
> npm total downloads: **19,467** (2026-08-14 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-08-14:2026-12-21/dsh-output-styles); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Introduction

`dsh-output-styles` brings Claude Code's `outputStyles` workflow to DeepSeek Harness. Output styles live as plain Markdown files, ship with 6 built-in presets, persist per session via `/style` and a Web picker, and inject into every system prompt assembly—alongside an `output.render.*` presenter registry and `/transcript` export command.

## Quick Start

1. Install the plugin into your target profile:

```sh
dsh plugin --profile web add dsh-output-styles
```

2. Restart the DSH profile.
3. Type `/style` in the composer to open the Web picker, or run `/style concise` to switch the active session directly.

## Core Capabilities

- **6 Built-In Presets + Markdown Custom Styles**: Includes `concise`, `explanatory`, `formal`, `learning`, `proactive`, and `step-by-step`, plus hot-reloading of custom `.md` style files from `stylesDir`.
- **Per-Session Persistence & Prompt Injection**: Stores the active choice in the `output_style` storage domain and injects it via `systemPrompt.section()` (default order `90`) on every turn without leaking across sessions.
- **Presenter Registry & Conditional Rules**: Exposes `output.render.*` presenter registration and `rules` matching; both `defaultStyle` and `rules` are volatile and live-editable from Web settings.
- **Compatibility & Transcript Export**: Supports `compatJson: true` legacy JSON config reading and provides `/transcript` for Markdown/HTML export (approval-gated when using `--save`).

## How It Works

![dsh-output-styles workflow: stylesDir loads built-in and custom Markdown styles, /style writes to the output_style storage domain, and systemPrompt.section injects instructions in order](docs/assets/dsh-output-styles-flow-v5-light.svg)

On startup, the plugin loads built-in presets and Markdown files from `stylesDir` (watching for changes when `watchStyles` is enabled). Selecting a style via `/style` records it in the `output_style` storage domain so each subsequent turn injects the corresponding instructions at `sectionOrder`.

## Commands, Tools & UI

| Surface | Kind | Purpose |
|---|---|---|
| `/style` | Slash command + Web `popupSelect` | Open the style picker or switch directly to a named style / off |
| `/transcript` | Slash command | Export the current session as Markdown or HTML (`--save` requires approval) |
| `output.render.*` | Presenter registry | Register and dispatch custom output presenters via rules |

## Configuration

The 8 most common configuration keys are listed below. For all 11 keys, types, and defaults, see [docs/configuration.md](docs/configuration.md).

| Key | Type | Default | Description |
|---|---|---|---|
| `stylesDir` | `string` | `".dsh/styles"` | Directory containing custom Markdown style files |
| `maxStyleChars` | `number` | `8000` | Maximum characters injected per style into the system prompt |
| `defaultStyle` | `string` | `""` | Default style applied to new sessions (Web live-editable) |
| `compatJson` | `boolean` | `true` | Enable compatibility reading of legacy JSON style configs |
| `sectionOrder` | `number` | `90` | Ordering weight when injecting via `systemPrompt.section()` |
| `includeBuiltins` | `boolean` | `true` | Include the 6 built-in output styles |
| `watchStyles` | `boolean` | `true` | Watch `stylesDir` for live reloads on file changes |
| `rules` | `object[]` | `[]` | Conditional matching rules for presenters/styles (Web live-editable) |

## Security Boundaries, Permissions & Known Limitations

- **Declared Permissions**: `fs:read`, `fs:write`, `fs:watch`, `storage:read`, `storage:write`, `settings:read`.
- **Approval-Gated Disk Writes**: Saving transcripts with `/transcript --save` requires explicit user approval.
- **Context Budget Guard**: Custom styles exceeding `maxStyleChars` are truncated to protect prompt budget.

## Compatibility

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Protocol `harness-profile` · License `Apache-2.0`
<!-- automd:compat -->

## Extensions & Advanced Usage

- **Team Style Library**: Add `<name>.md` files to `stylesDir` with `watchStyles: true`; new styles appear immediately in `/style` without restarting the profile.
- **Volatile Live Tuning**: Adjust `defaultStyle` or `rules` directly in Web settings to switch tone or presenter routing on the fly.

## FAQ

**Q: Does changing `/style` rewrite earlier messages in the conversation?**
No. Style instructions only take effect on system prompt assemblies for subsequent turns.

**Q: How do I return to the model's default behavior?**
Run `/style` and pick "Off (default)" to clear the session's `output_style` override.

## Ecosystem & Interoperability

`dsh-output-styles` is part of the PerryLink DSH plugin family and pairs smoothly with `dsh-composer-history` and `dsh-translate`. See the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

```sh
pnpm install
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
