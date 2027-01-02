# dsh-output-styles

> Wechsle den Ausgabestil des Modells zur Laufzeit – einmal `/style concise` ausführen und jede weitere Antwort bleibt prägnant.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-output-styles
```

> Community-Plugin, nicht mit DeepSeek verbunden. Kanonisches Repository: `PerryLink/dsh-output-styles` (mit Gitee-Mirror).

![Echter Screenshot von dsh-output-styles: /style-Auswahl in der DSH Web UI mit Aus und sechs integrierten Ausgabestilen](docs/assets/dsh-output-styles-style-picker-2026-12-13.png)

*Echte Aufnahme (2026-12-13, DSH `dsh-v0.3.0-rc.1`): `/style` öffnet in einer laufenden Sitzung das `popupSelect`-Menü mit aktivem `concise`.*

### Erster Test nach der Installation

> Gib `/style` ein, um die Stilauswahl zu öffnen, oder direkt `/style concise`, um die aktuelle Sitzung auf kompakte Antworten umzustellen.

## Überblick

`dsh-output-styles` bringt den `outputStyles`-Workflow von Claude Code zu DeepSeek Harness. Ausgabestile liegen als normale Markdown-Dateien vor, umfassen 6 integrierte Presets, werden pro Sitzung über `/style` und den Web-Picker gespeichert und bei jedem System-Prompt-Aufbau automatisch injiziert – ergänzt um eine `output.render.*`-Presenter-Registry und den Exportbefehl `/transcript`.

## Schnellstart

1. Plugin im Zielprofil installieren:

```sh
dsh plugin --profile web add dsh-output-styles
```

2. Das entsprechende DSH-Profil neu starten.
3. Im Eingabefeld `/style` für den Web-Picker oder direkt `/style concise` für den sofortigen Stilwechsel eingeben.

## Kernfunktionen

- **6 integrierte Stile + eigene Markdown-Stile**: Liefert `concise`, `explanatory`, `formal`, `learning`, `proactive` und `step-by-step` mit und lädt eigene `.md`-Dateien aus `stylesDir` per Dateiüberwachung im laufenden Betrieb neu.
- **Sitzungsbezogene Persistenz & Prompt-Injektion**: Speichert die Auswahl in der Domain `output_style` und injiziert sie über `systemPrompt.section()` (Standardreihenfolge `90`), ohne andere Sitzungen zu beeinflussen.
- **Presenter-Registry & Bedingungsregeln**: Unterstützt `output.render.*` und `rules`; `defaultStyle` und `rules` lassen sich in den Web-Einstellungen live ändern.
- **Kompatibilität & Transkript-Export**: Liest ältere JSON-Konfigurationen über `compatJson: true` und exportiert Sitzungen per `/transcript` als Markdown oder HTML (`--save` erfordert eine Freigabe).

## Funktionsweise

![Workflow von dsh-output-styles: stylesDir lädt integrierte und eigene Markdown-Stile, /style schreibt in output_style und systemPrompt.section injiziert nach Reihenfolge](docs/assets/dsh-output-styles-flow-v5-light.svg)

Beim Start lädt das Plugin integrierte sowie eigene Markdown-Stile aus `stylesDir` und überwacht Änderungen bei aktivem `watchStyles`. Nach der Wahl über `/style` wird der Zustand in `output_style` abgelegt und bei jeder weiteren Runde gemäß `sectionOrder` in den System-Prompt eingebunden.

## Befehle, Werkzeuge & Oberfläche

| Einstieg | Typ | Beschreibung |
|---|---|---|
| `/style` | Slash-Befehl + Web-`popupSelect` | Öffnet die Stilauswahl oder wechselt direkt zu einem Stil / Standardmodus |
| `/transcript` | Slash-Befehl | Exportiert die aktuelle Sitzung als Markdown oder HTML (`--save` mit Freigabe-Gate) |
| `output.render.*` | Presenter-Registry | Registriert und verteilt benutzerdefinierte Ausgabe-Presenter per Regelwerk |

## Konfiguration

Die 8 wichtigsten Konfigurationsschlüssel im Überblick; alle 11 Schlüssel samt Typen und Standardwerten stehen in [docs/configuration.md](docs/configuration.md).

| Schlüssel | Typ | Standard | Beschreibung |
|---|---|---|---|
| `stylesDir` | `string` | `".dsh/styles"` | Verzeichnis für eigene Markdown-Stildateien |
| `maxStyleChars` | `number` | `8000` | Maximale Zeichenzahl pro Stil im System-Prompt |
| `defaultStyle` | `string` | `""` | Standardstil für neue Sitzungen (im Web live änderbar) |
| `compatJson` | `boolean` | `true` | Kompatibles Einlesen älterer JSON-Stilkonfigurationen |
| `sectionOrder` | `number` | `90` | Sortiergewicht für die Injektion in `systemPrompt.section()` |
| `includeBuiltins` | `boolean` | `true` | Lädt die 6 integrierten Ausgabestile |
| `watchStyles` | `boolean` | `true` | Überwacht `stylesDir` und lädt Änderungen automatisch neu |
| `rules` | `object[]` | `[]` | Regelwerk für Presenter- oder Stilzuordnung (im Web live änderbar) |

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Deklarierte Berechtigungen**: `fs:read`, `fs:write`, `fs:watch`, `storage:read`, `storage:write`, `settings:read`.
- **Freigabe-Gate**: `/transcript --save` verlangt vor dem Schreiben auf die Festplatte eine ausdrückliche Nutzerfreigabe.
- **Zeichenlimit**: Eigene Stile oberhalb von `maxStyleChars` werden zum Schutz des Kontextbudgets gekürzt.

## Kompatibilität

DSH `>=0.4.0-rc.1 <0.5.0-0` (abgestimmt auf `0.4.1-alpha.1` und PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Protokoll `harness-profile` · Lizenz `Apache-2.0` · Zuletzt geprüft `dsh-v0.4.1-alpha.1` (2026-12-29)

## Erweiterung & Fortgeschrittenes

- **Team-Stilvorlagen**: Lege `<name>.md` in `stylesDir` an und nutze `watchStyles: true`, damit neue Stile ohne Neustart im `/style`-Picker erscheinen.
- **Dynamische Feinabstimmung**: Änderungen an `defaultStyle` oder `rules` im Web-Einstellungsbereich greifen sofort je Projekt oder Rolle.

## FAQ

**F: Beeinflusst ein Wechsel von `/style` bereits erzeugte Nachrichten?**
Nein. Die Stilanweisung greift erst ab der nächsten System-Prompt-Zusammensetzung; bestehende Nachrichten bleiben unverändert.

**F: Wie stelle ich den Standard-Ausgabestil des Modells wieder her?**
Gib `/style` ein und wähle „Aus (Standard)“, um die `output_style`-Überschreibung der aktuellen Sitzung zu löschen.

## Ökosystem & Interoperabilität

`dsh-output-styles` gehört zur PerryLink-DSH-Plugin-Familie und harmoniert mit Plugins wie `dsh-composer-history` und `dsh-translate`. Das vollständige Verzeichnis findest du unter [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run check
```

Veröffentlicht unter der [Apache-2.0](LICENSE)-Lizenz.
