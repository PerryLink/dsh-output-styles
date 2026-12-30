/**
 * Browser half of `dsh-output-styles`: a popup picker decorating the HOST
 * `/style` command. The picker reads the `style` session projection
 * (`{ options, currentValue }`), which the host plugin keeps fresh, and
 * submits the completed `/style <name>` / `/style off` line back through the
 * command Remote — so every switch keeps the host's durable command
 * lifecycle (`command/run`/`command/done`) and the projection stays the
 * single displayed fact.
 * @module dsh-output-styles/client
 */

import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-api-remotes/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type { CommandUiContract, SelectOption } from '@deepseek-ai/dsh-client-ui-commands/client'
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots'
import type { StyleSelectionView } from '../types.ts'
import { en, zh, type StyleKey } from './locales.ts'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** The style picker's copy. */
    style: StyleKey
  }
}

/** Client plugin name; keep stable after publishing. */
export const name = 'dsh-output-styles-client'

/** Required client services: the command surface, the sessions face, the command Remote (and its command face), and locale. */
export const inject = ['commandUi', 'locale', 'remote', 'remote:commands', 'sessions']

/** Dictionary namespace owned by this plugin. */
const NS = 'style'

/**
 * Minimal structural contract of an observable face: the `style` projection
 * is read through `getSnapshot` only.
 */
interface ObservableSnapshot<T> {
  getSnapshot(): T
}

/**
 * The projection-carrying session face reached through the sessions binding;
 * only the projection lookup the picker uses is named.
 */
interface StyleSessionBinding {
  session: {
    projections: {
      faceOf(name: string): ObservableSnapshot<unknown>
    }
  }
}

/**
 * Minimal structural contract of the client sessions face the picker needs.
 * Declared locally because the owner package of `ISessions` moved across
 * harness lines (rc.2's client runtime, then the session controller, which
 * sits outside the published plugin peer line); the runtime contract is
 * structural, so only the `binding` lookup is named here.
 */
interface ISessions {
  binding(sessionId: string): StyleSessionBinding | undefined
}

/** The picker row that restores the project default; stable, never a style name. */
const OFF_ID = 'off'

/** Flatten the projection into picker rows: the off row first, then one row per style. */
function optionsOf(view: StyleSelectionView, t: TranslateNS<typeof NS>): SelectOption[] {
  const rows: SelectOption[] = [{
    id: OFF_ID,
    label: t('option.off'),
    detail: view.promptInjection === 'disabled'
      ? `${t('option.offDetail')} · ${t('option.injectionDisabled')}`
      : t('option.offDetail'),
    active: view.currentValue === null,
  }]
  for (const option of view.options) {
    rows.push({
      id: option.value,
      label: option.name,
      detail: option.whenToUse !== undefined
        ? `${option.description} · ${option.whenToUse}`
        : option.description,
      active: view.currentValue === option.value,
    })
  }
  return rows
}

/**
 * Client plugin body: register the `style` dictionaries and decorate the
 * host `/style` command's bare invocation with the projection-backed picker.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  const parentFiber = (ctx as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
  if (parentFiber?.isDisposed || parentFiber?.signal?.aborted) return
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-output-styles: style dictionaries')
  const t = ctx.locale.bind(NS)

  ctx.inject(['commandUi', 'remote', 'remote:commands', 'sessions'], (scope: ClientContext) => {
    const scopeFiber = (scope as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
    if (parentFiber?.isDisposed || parentFiber?.signal?.aborted || scopeFiber?.isDisposed || scopeFiber?.signal?.aborted) return
    const commandUi = scope.get('commandUi') as CommandUiContract
    // The client sessions service is read through the local structural
    // contract above: its owner package changed across harness lines while
    // the runtime shape (binding → projections → observable face) is stable.
    const sessions = scope.get('sessions') as unknown as ISessions
    const remote = scope.remote

    scope.effect(() => commandUi.decorate({
      name: 'style',
      available: () => true,
      ui: {
        kind: 'popupSelect',
        options: async (session, signal) => {
          // The shell passes an attempt-scoped signal: a popup closed before
          // this read resolves must not receive rows. The projection read is
          // synchronous, so the pre-check is the whole contract here.
          if (signal.aborted) return []
          const binding = sessions.binding(session.sessionId)
          const view = binding?.session.projections.faceOf('style').getSnapshot() as StyleSelectionView | undefined
          if (view === undefined) return []
          if (signal.aborted) return []
          return optionsOf(view, t)
        },
        onSelect: async (option, session) => {
          const line = option.id === OFF_ID ? '/style off' : `/style ${option.id}`
          const result = await remote.commands.execute(session.sessionId, line, [])
          if (!result.ok) {
            throw new Error(`command.execute failed: ${result.error.code}: ${result.error.message}`)
          }
          if (result.value === undefined) {
            throw new Error(`unknown or malformed command: ${line}`)
          }
        },
      },
    }), 'dsh-output-styles: /style picker')
  })
}

export type { SessionId } from '@deepseek-ai/dsh-api-remotes/client'
