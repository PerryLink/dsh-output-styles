# dsh-output-styles

Switch the model's output style at runtime—run `/style concise` once and every subsequent reply stays concise.

![dsh-output-styles real screenshot: /style picker opened in DSH Web UI](assets/dsh-output-styles-style-picker-2026-12-13.png)

## What It Does

Defines model output styles as plain Markdown files, ships with 6 built-in presets (`concise`, `explanatory`, `formal`, `learning`, `proactive`, `step-by-step`), persists per-session selections via `/style` and the Web `popupSelect` picker, injects active style instructions on every system prompt assembly, and adds an `output.render.*` presenter registry plus `/transcript` session export.

## Try Right After Installing

- Type `/style` to open the output style picker and switch styles for the current session.
- Type `/style concise` to switch the active session directly into concise reply mode.
- Type `/transcript` to export the current session to Markdown or HTML (`--save` triggers an approval gate before writing to disk).

## Highlights

- **6 Built-In Presets + Hot-Reloaded Markdown Styles**: Watches `.md` files in `stylesDir` (default `.dsh/styles`) so team templates apply immediately without restarting.
- **Per-Session Persistence**: Stores style state in the `output_style` domain and injects via `systemPrompt.section()` (default order `90`) without affecting other sessions.
- **Presenter Registry & Volatile Rules**: Supports `output.render.*` presenter registration and conditional `rules`; both `defaultStyle` and `rules` update live from Web settings.
- **Context & Approval Guardrails**: Truncates custom styles exceeding `maxStyleChars` (default `8000`) to protect context budget and requires user approval before `/transcript --save` writes to disk.

## Install

```sh
dsh plugin --profile web add dsh-output-styles
```

## Key Configuration

| Key | Type | Default | Description |
|---|---|---|---|
| `stylesDir` | `string` | `".dsh/styles"` | Directory for custom Markdown style files |
| `maxStyleChars` | `number` | `8000` | Max characters injected per style into the system prompt |
| `defaultStyle` | `string` | `""` | Default style for new sessions (hot-editable in Web settings) |
| `compatJson` | `boolean` | `true` | Enable legacy JSON style configuration compatibility |
| `sectionOrder` | `number` | `90` | Ordering weight for `systemPrompt.section()` injection |
| `includeBuiltins` | `boolean` | `true` | Load the 6 built-in output styles |
| `watchStyles` | `boolean` | `true` | Watch `stylesDir` for changes and auto-reload |
| `rules` | `object[]` | `[]` | Conditional rules matching presenters or styles (hot-editable) |

See `docs/configuration.md` for all 11 configuration keys. Licensed under Apache-2.0.
