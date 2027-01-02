# dsh-output-styles

> Troque o estilo de saída do modelo em tempo de execução — execute `/style concise` uma vez e todas as respostas seguintes permanecem concisas.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-output-styles?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-output-styles) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-output-styles/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-output-styles/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-output-styles?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-output-styles) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-output-styles?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-output-styles?ref=badge)

```sh
dsh plugin --profile web add dsh-output-styles
```

> Plugin comunitário, sem afiliação com a DeepSeek. Repositório canônico: [PerryLink/dsh-output-styles](https://github.com/PerryLink/dsh-output-styles) ([espelho Gitee](https://gitee.com/perrylink/dsh-output-styles)).

![Captura real do dsh-output-styles: seletor /style aberto na DSH Web UI listando Off e seis estilos integrados](docs/assets/dsh-output-styles-style-picker-2026-12-13.png)

*Captura real (2026-12-13, DSH `dsh-v0.3.0-rc.1`): digitar `/style` em uma sessão ativa abre o seletor `popupSelect` com `concise` ativo.*

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **19,467** (2026-08-14 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-08-14:2026-12-21/dsh-output-styles); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Introdução

`dsh-output-styles` traz o fluxo `outputStyles` do Claude Code para o DeepSeek Harness. Os estilos de saída vivem como arquivos Markdown simples, incluem 6 predefinições integradas, persistem por sessão via `/style` e seletor web, e são injetados em cada montagem do prompt de sistema junto com um registro de apresentadores `output.render.*` e o comando `/transcript`.

## Início rápido

1. Instale o plugin no perfil desejado:

```sh
dsh plugin --profile web add dsh-output-styles
```

2. Reinicie o perfil DSH.
3. Digite `/style` no compositor para abrir o seletor web, ou execute `/style concise` para alternar a sessão ativa diretamente.

## Capacidades principais

- **6 predefinições integradas + estilos Markdown personalizados**: inclui `concise`, `explanatory`, `formal`, `learning`, `proactive` e `step-by-step`, além de recarga dinâmica de arquivos `.md` personalizados em `stylesDir`.
- **Persistência por sessão e injeção de prompt**: armazena a escolha ativa no domínio de armazenamento `output_style` e a injeta via `systemPrompt.section()` (ordem padrão `90`) a cada turno sem vazar entre sessões.
- **Registro de apresentadores e regras condicionais**: expõe o registro `output.render.*` e correspondência de `rules`; tanto `defaultStyle` quanto `rules` são voláteis e editáveis ao vivo nas configurações web.
- **Compatibilidade e exportação de transcrição**: suporta leitura legada `compatJson: true` e oferece `/transcript` para exportação em Markdown/HTML (com aprovação ao usar `--save`).

## Como funciona

![Fluxo do dsh-output-styles: stylesDir carrega estilos Markdown integrados e personalizados, /style grava no domínio output_style e systemPrompt.section injeta instruções em ordem](docs/assets/dsh-output-styles-flow-v5-light.svg)

Na inicialização, o plugin carrega as predefinições integradas e arquivos Markdown de `stylesDir` (monitorando alterações quando `watchStyles` está ativo). Selecionar um estilo via `/style` grava-o no domínio `output_style` para que cada turno seguinte injete as instruções correspondentes em `sectionOrder`.

## Comandos, ferramentas e interface

| Superfície | Tipo | Finalidade |
|---|---|---|
| `/style` | Comando slash + Web `popupSelect` | Abre o seletor de estilos ou alterna diretamente para um estilo / desativado |
| `/transcript` | Comando slash | Exporta a sessão atual em Markdown ou HTML (`--save` exige aprovação) |
| `output.render.*` | Registro de apresentadores | Registra e despacha apresentadores de saída personalizados via regras |

## Configuração

Abaixo estão listadas as 8 chaves de configuração mais comuns. Para todas as 11 chaves, tipos e padrões, consulte [docs/configuration.md](docs/configuration.md).

| Chave | Tipo | Padrão | Descrição |
|---|---|---|---|
| `stylesDir` | `string` | `".dsh/styles"` | Diretório contendo arquivos de estilo Markdown personalizados |
| `maxStyleChars` | `number` | `8000` | Máximo de caracteres injetados por estilo no prompt de sistema |
| `defaultStyle` | `string` | `""` | Estilo padrão aplicado a novas sessões (editável ao vivo na Web) |
| `compatJson` | `boolean` | `true` | Habilita leitura compatível de configurações de estilo JSON legadas |
| `sectionOrder` | `number` | `90` | Peso de ordenação ao injetar via `systemPrompt.section()` |
| `includeBuiltins` | `boolean` | `true` | Inclui os 6 estilos de saída integrados |
| `watchStyles` | `boolean` | `true` | Observa `stylesDir` para recargas ao vivo quando arquivos mudam |
| `rules` | `object[]` | `[]` | Regras condicionais para apresentadores/estilos (editável ao vivo na Web) |

## Limites de segurança, permissões e limitações conhecidas

- **Permissões declaradas**: `fs:read`, `fs:write`, `fs:watch`, `storage:read`, `storage:write`, `settings:read`.
- **Gravações em disco com aprovação**: salvar transcrições com `/transcript --save` requer aprovação explícita do usuário.
- **Proteção de orçamento de contexto**: estilos personalizados que excedam `maxStyleChars` são truncados para preservar o orçamento do prompt.

## Compatibilidade

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Protocolo `harness-profile` · Licença `Apache-2.0`
<!-- automd:compat -->

## Extensões e uso avançado

- **Biblioteca de estilos da equipe**: adicione arquivos `<name>.md` em `stylesDir` com `watchStyles: true`; novos estilos aparecem imediatamente em `/style` sem reiniciar o perfil.
- **Ajuste volátil ao vivo**: altere `defaultStyle` ou `rules` diretamente nas configurações web para mudar o tom ou o roteamento em tempo real.

## Perguntas frequentes

**P: Mudar `/style` reescreve mensagens anteriores da conversa?**
Não. As instruções de estilo afetam apenas a montagem do prompt de sistema nos turnos seguintes.

**P: Como voltar ao comportamento padrão do modelo?**
Execute `/style` e selecione "Off (default)" para limpar a sobrescrita `output_style` da sessão.

## Ecossistema e interoperabilidade

`dsh-output-styles` faz parte da família de plugins PerryLink DSH e combina facilmente com `dsh-composer-history` e `dsh-translate`. Veja o catálogo completo de 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
