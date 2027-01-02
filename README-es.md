# dsh-output-styles

> Cambia el estilo de salida del modelo en tiempo de ejecución: ejecuta `/style concise` una vez y cada respuesta posterior se mantendrá concisa.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-output-styles?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-output-styles) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-output-styles/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-output-styles/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-output-styles?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-output-styles) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-output-styles?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-output-styles?ref=badge)

```sh
dsh plugin --profile web add dsh-output-styles
```

> Plugin comunitario, no afiliado con DeepSeek. Repositorio canónico: [PerryLink/dsh-output-styles](https://github.com/PerryLink/dsh-output-styles) ([espejo en Gitee](https://gitee.com/perrylink/dsh-output-styles)).

![Captura real de dsh-output-styles: selector /style abierto en DSH Web UI mostrando Off y seis estilos integrados](docs/assets/dsh-output-styles-style-picker-2026-12-13.png)

*Captura real (2026-12-13, DSH `dsh-v0.3.0-rc.1`): al escribir `/style` en una sesión activa se abre el selector `popupSelect` con `concise` activo.*

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **19,467** (2026-08-14 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-08-14:2026-12-21/dsh-output-styles); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Introducción

`dsh-output-styles` trae el flujo `outputStyles` de Claude Code a DeepSeek Harness. Los estilos de salida viven como archivos Markdown planos, incluyen 6 preajustes integrados, persisten por sesión mediante `/style` y un selector web, y se inyectan en cada ensamblaje del prompt del sistema junto con un registro de presentadores `output.render.*` y el comando `/transcript`.

## Inicio rápido

1. Instala el plugin en tu perfil de destino:

```sh
dsh plugin --profile web add dsh-output-styles
```

2. Reinicia el perfil de DSH.
3. Escribe `/style` en el editor para abrir el selector web, o ejecuta `/style concise` para cambiar la sesión activa directamente.

## Capacidades principales

- **6 preajustes integrados + estilos Markdown personalizados**: incluye `concise`, `explanatory`, `formal`, `learning`, `proactive` y `step-by-step`, además de recarga en caliente de archivos `.md` personalizados desde `stylesDir`.
- **Persistencia por sesión e inyección en el prompt**: guarda la selección activa en el dominio de almacenamiento `output_style` y la inyecta mediante `systemPrompt.section()` (orden predeterminado `90`) en cada turno sin filtrarse entre sesiones.
- **Registro de presentadores y reglas condicionales**: expone el registro `output.render.*` y coincidencia de `rules`; tanto `defaultStyle` como `rules` son volátiles y editables en vivo desde los ajustes web.
- **Compatibilidad y exportación de transcripciones**: admite lectura heredada `compatJson: true` y ofrece `/transcript` para exportar en Markdown/HTML (con aprobación al usar `--save`).

## Cómo funciona

![Flujo de trabajo de dsh-output-styles: stylesDir carga estilos Markdown integrados y personalizados, /style escribe en el dominio output_style y systemPrompt.section inyecta instrucciones en orden](docs/assets/dsh-output-styles-flow-v5-light.svg)

Al iniciar, el plugin carga los preajustes integrados y archivos Markdown desde `stylesDir` (observando cambios cuando `watchStyles` está activo). Seleccionar un estilo con `/style` lo registra en el dominio `output_style` para que cada turno posterior inyecte las instrucciones correspondientes en `sectionOrder`.

## Comandos, herramientas e interfaz

| Superficie | Tipo | Propósito |
|---|---|---|
| `/style` | Comando slash + Web `popupSelect` | Abre el selector de estilos o cambia directamente a un estilo / desactivado |
| `/transcript` | Comando slash | Exporta la sesión actual como Markdown o HTML (`--save` requiere aprobación) |
| `output.render.*` | Registro de presentadores | Registra y despacha presentadores de salida personalizados mediante reglas |

## Configuración

A continuación se muestran las 8 claves de configuración más comunes. Para las 11 claves, tipos y valores predeterminados, consulta [docs/configuration.md](docs/configuration.md).

| Clave | Tipo | Valor predeterminado | Descripción |
|---|---|---|---|
| `stylesDir` | `string` | `".dsh/styles"` | Directorio que contiene archivos de estilo Markdown personalizados |
| `maxStyleChars` | `number` | `8000` | Máximo de caracteres inyectados por estilo en el prompt del sistema |
| `defaultStyle` | `string` | `""` | Estilo predeterminado para nuevas sesiones (editable en vivo en Web) |
| `compatJson` | `boolean` | `true` | Habilita lectura compatible de configuraciones de estilo JSON heredadas |
| `sectionOrder` | `number` | `90` | Peso de orden al inyectar mediante `systemPrompt.section()` |
| `includeBuiltins` | `boolean` | `true` | Incluye los 6 estilos de salida integrados |
| `watchStyles` | `boolean` | `true` | Observa `stylesDir` para recargas en vivo al modificar archivos |
| `rules` | `object[]` | `[]` | Reglas condicionales para presentadores/estilos (editable en vivo en Web) |

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos declarados**: `fs:read`, `fs:write`, `fs:watch`, `storage:read`, `storage:write`, `settings:read`.
- **Escrituras en disco con aprobación**: guardar transcripciones con `/transcript --save` requiere aprobación explícita del usuario.
- **Límite de presupuesto de contexto**: los estilos personalizados que superen `maxStyleChars` se truncan para proteger el presupuesto del prompt.

## Compatibilidad

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Protocolo `harness-profile` · Licencia `Apache-2.0`
<!-- automd:compat -->

## Extensiones y uso avanzado

- **Biblioteca de estilos del equipo**: añade archivos `<name>.md` en `stylesDir` con `watchStyles: true`; los nuevos estilos aparecen de inmediato en `/style` sin reiniciar el perfil.
- **Ajuste volátil en vivo**: modifica `defaultStyle` o `rules` directamente en los ajustes web para cambiar tono o enrutamiento al vuelo.

## Preguntas frecuentes

**P: ¿Cambiar `/style` reescribe mensajes anteriores de la conversación?**
No. Las instrucciones de estilo solo se aplican al ensamblaje del prompt del sistema en turnos posteriores.

**P: ¿Cómo vuelvo al comportamiento predeterminado del modelo?**
Ejecuta `/style` y elige «Off (default)» para limpiar la sobrescritura `output_style` de la sesión.

## Ecosistema e interoperabilidad

`dsh-output-styles` forma parte de la familia de plugins PerryLink DSH y combina bien con `dsh-composer-history` y `dsh-translate`. Consulta el catálogo completo de 99 plugins en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run check
```

Licenciado bajo [Apache-2.0](LICENSE).

<!-- automd:footer -->
