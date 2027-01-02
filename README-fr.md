# dsh-output-styles

> Changez le style de sortie du modèle à chaud — lancez `/style concise` une seule fois et chaque réponse suivante reste concise.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-output-styles
```

> Plugin communautaire, non affilié à DeepSeek. Dépôt principal : `PerryLink/dsh-output-styles` (avec miroir Gitee).

![Capture réelle de dsh-output-styles : sélecteur /style ouvert dans DSH Web UI affichant Désactivé et six styles intégrés](docs/assets/dsh-output-styles-style-picker-2026-12-13.png)

*Capture réelle (2026-12-13, DSH `dsh-v0.3.0-rc.1`) : saisir `/style` dans une session active ouvre le sélecteur `popupSelect` avec `concise` sélectionné.*

### Première commande à essayer

> Saisissez `/style` pour ouvrir le sélecteur de style, ou directement `/style concise` pour passer la session courante en mode concis.

## Présentation

`dsh-output-styles` apporte l'équivalent de `outputStyles` de Claude Code à DeepSeek Harness. Les styles de sortie sont définis en simples fichiers Markdown, incluent 6 préréglages prêts à l'emploi, persistent par session via `/style` et un sélecteur Web, et s'injectent automatiquement à chaque assemblage du prompt système, accompagnés d'un registre de présentateurs `output.render.*` et de la commande d'export `/transcript`.

## Démarrage rapide

1. Installez le plugin sur le profil cible :

```sh
dsh plugin --profile web add dsh-output-styles
```

2. Redémarrez le profil DSH correspondant.
3. Saisissez `/style` dans la zone de saisie pour ouvrir le sélecteur Web, ou `/style concise` pour appliquer un style immédiatement.

## Fonctionnalités clés

- **6 styles intégrés + extensions Markdown personnalisées** : fournit `concise`, `explanatory`, `formal`, `learning`, `proactive` et `step-by-step`, et surveille les fichiers `.md` dans `stylesDir` pour un rechargement à chaud.
- **Persistance par session et injection dans le prompt système** : enregistre le choix dans le domaine `output_style` et l'injecte via `systemPrompt.section()` (ordre par défaut `90`) sans affecter les autres sessions.
- **Registre de présentateurs et règles conditionnelles** : prend en charge `output.render.*` ainsi que des règles `rules` ; `defaultStyle` et `rules` sont modifiables à chaud depuis les paramètres Web.
- **Compatibilité et export de session** : prend en charge `compatJson: true` pour lire les configurations JSON héritées, et `/transcript` pour exporter une session en Markdown ou HTML (`--save` passe par une porte d'approbation).

## Fonctionnement

![Flux dsh-output-styles : stylesDir charge les styles Markdown intégrés et personnalisés, /style écrit dans output_style et systemPrompt.section injecte selon l'ordre](docs/assets/dsh-output-styles-flow-v5-light.svg)

Au démarrage, le plugin charge les styles intégrés et ceux présents dans `stylesDir`, en surveillant les modifications lorsque `watchStyles` est actif. Quand `/style` est choisi dans une session, l'état est persisté dans `output_style` puis injecté à chaque tour selon `sectionOrder`.

## Commandes, outils et interface

| Entrée | Type | Rôle |
|---|---|---|
| `/style` | Commande slash + `popupSelect` Web | Ouvre le sélecteur ou bascule vers un style précis / désactive la surcharge |
| `/transcript` | Commande slash | Exporte la session courante en Markdown ou HTML (approbation requise avec `--save`) |
| `output.render.*` | Registre de présentateurs | Enregistre et distribue des présentateurs personnalisés selon des règles |

## Configuration

Voici les 8 clés les plus utilisées ; la liste complète des 11 clés, types et valeurs par défaut figure dans [docs/configuration.md](docs/configuration.md).

| Clé | Type | Défaut | Description |
|---|---|---|---|
| `stylesDir` | `string` | `".dsh/styles"` | Répertoire des fichiers de style Markdown personnalisés |
| `maxStyleChars` | `number` | `8000` | Nombre maximal de caractères injectés par style dans le prompt système |
| `defaultStyle` | `string` | `""` | Nom du style par défaut pour les nouvelles sessions (modifiable à chaud) |
| `compatJson` | `boolean` | `true` | Active la lecture compatible des anciennes configurations JSON |
| `sectionOrder` | `number` | `90` | Poids d'ordre lors de l'injection dans `systemPrompt.section()` |
| `includeBuiltins` | `boolean` | `true` | Charge les 6 styles de sortie intégrés |
| `watchStyles` | `boolean` | `true` | Surveille `stylesDir` et recharge automatiquement les modifications |
| `rules` | `object[]` | `[]` | Liste de règles conditionnelles pour présentateurs ou styles (modifiable à chaud) |

## Limites de sécurité, permissions et restrictions connues

- **Permissions déclarées** : `fs:read`, `fs:write`, `fs:watch`, `storage:read`, `storage:write`, `settings:read`.
- **Porte d'approbation** : `/transcript --save` exige une validation explicite de l'utilisateur avant toute écriture sur disque.
- **Troncature de sécurité** : tout style personnalisé dépassant `maxStyleChars` est tronqué pour préserver le budget de contexte.

## Compatibilité

DSH `>=0.4.0-rc.1 <0.5.0-0` (aligné sur `0.4.1-alpha.1` et le mode PTC par défaut) · Node `^24.22.3 || >=26.13.1` · Protocole `harness-profile` · Licence `Apache-2.0` · Dernière vérification `dsh-v0.4.1-alpha.1` (2026-12-29)

## Extensions et usages avancés

- **Modèles de style d'équipe** : créez `<name>.md` dans `stylesDir` avec `watchStyles: true` pour le rendre disponible immédiatement dans `/style` sans redémarrer.
- **Ajustement dynamique** : modifier `defaultStyle` ou `rules` dans le panneau Web s'applique instantanément selon le projet ou le rôle.

## FAQ

**Q : Changer de `/style` modifie-t-il les messages déjà générés ?**
Non. Les instructions de style ne s'appliquent qu'aux prochains assemblages du prompt système ; l'historique reste intact.

**Q : Comment revenir au style par défaut du modèle ?**
Saisissez `/style` et sélectionnez « Désactivé (par défaut) » pour effacer la surcharge `output_style` de la session courante.

## Écosystème et interopérabilité

`dsh-output-styles` fait partie de la famille de plugins PerryLink DSH et se combine bien avec `dsh-composer-history` ou `dsh-translate`. Consultez le catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run check
```

Distribué sous licence [Apache-2.0](LICENSE).
