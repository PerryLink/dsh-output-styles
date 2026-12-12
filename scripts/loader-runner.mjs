// scripts/loader-runner.mjs — real Loader composition runner for
// dsh-output-styles (community five-layer model, layer 4). An independent
// process boots a real Context, mounts the vendored Loader with the Include
// builtin, reads the given cordis.yml (service rows for session, system
// prompt, commands, and the routed storage backend, then the plugin row),
// and asserts the plugin's contributions through the authoritative registries
// plus one real behavior: /style switches the bundled `concise` style and the
// assembled system prompt carries the style body. This proves the built entry
// loads under plain Node (A1) and that inject + config resolution worked.
//
// Usage: node scripts/loader-runner.mjs <cordis.yml>
// Exit 0 prints DSH_LOADER_RESULT <json>; any load or assertion failure exits
// non-zero with the reason on stderr (used by the invalid-config and
// default-export regression cases).

import { Context } from '@deepseek-ai/cordis'
import Include from '@deepseek-ai/cordis-plugin-include'
import Loader from '@deepseek-ai/cordis-plugin-loader'
import { SessionId } from '@deepseek-ai/dsh-session'
import { buildSessionHeader, checkSessionLog } from '@deepseek-ai/dsh-session'
import { ArraySessionData } from '@deepseek-ai/dsh-session-data'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const configArgument = process.argv[2]
if (configArgument === undefined) {
  console.error('usage: loader-runner.mjs <cordis.yml>')
  process.exit(2)
}

const configPath = resolve(configArgument)
const configRequire = createRequire(resolve(import.meta.dirname, '../package.json'))

const ctx = new Context()
try {
  ctx.baseUrl = `${pathToFileURL(dirname(configPath)).href}/`
  await ctx.plugin(Loader)
  ctx.loader.internal = /** @type {any} */ ({
    version: 'v2',
    async import(specifier) {
      if (specifier.startsWith('file:')) return import(specifier)
      if (specifier.startsWith('node:')) return import(specifier)
      const absolute = /^([a-zA-Z]:)?[\\/]/u.test(specifier)
      return import(pathToFileURL(absolute ? specifier : configRequire.resolve(specifier)).href)
    },
  })
  ctx.loader.builtins.include = Include
  await ctx.loader.create({
    name: 'cordis:include',
    config: { path: pathToFileURL(configPath).href },
  })
  await ctx.loader.await()

  // An entry whose Config failed validation never mounts its plugin, and the
  // Loader keeps the reason on the fiber (it logs it, which is invisible here
  // because this process attaches no log exporter). Surface that reason first,
  // so an invalid config fails loud with its OWN message — including the
  // schema's "expected boolean but got yes" line — instead of the downstream
  // "contribution is missing" symptom the failure causes. Rows read from the
  // included file live in that entry's subtree, so walk subtrees too.
  const allEntries = []
  const collect = (tree) => {
    for (const entry of Object.values(tree.store)) {
      allEntries.push(entry)
      if (entry.subtree) collect(entry.subtree)
    }
  }
  collect(ctx.loader)
  const failed = allEntries.filter(entry => entry.fiber?.state === 3 /* FiberState.FAILED */)
  if (failed.length > 0) {
    const reasons = failed.map(entry => `${entry.options.id}: ${String(entry.fiber?._error)}`)
    throw new Error(`Loader composition: entry failed to load: ${reasons.join('; ')}`)
  }

  // Authoritative registries carry the plugin's contributions.
  const sessionId = SessionId('dsh-output-styles-loader-runner')
  // 0.3: array data binds the `sessionData` service the composition mounts.
  const sessionDataService = ctx.get('sessionData')
  if (sessionDataService === undefined) throw new Error('Loader composition: sessionData service is missing')
  const sessionData = new ArraySessionData(checkSessionLog(sessionId, buildSessionHeader(sessionId), undefined, undefined, 'snapshot'), sessionDataService)
  const session = ctx.sessions.prepare(sessionData, { mode: 'create' })
  ctx.effect(function* () {
    yield ctx.sessions.enter(session)
    ctx.sessions.announce(session)
  }, 'loader-runner: createSession')
  const agent = /** @type {any} */ ({ id: session.id, session, options: {} })
  const commandNames = ctx.commands.list(agent).map(entry => entry.name)
  if (!commandNames.includes('style')) {
    throw new Error(`Loader composition: /style command is missing (commands: ${JSON.stringify(commandNames)})`)
  }

  // Real behavior: /style concise switches the bundled style.
  const execution = await ctx.commands.execute(agent, '/style concise', [], new AbortController().signal)
  if (execution?.result?.text !== 'switched to concise') {
    throw new Error(`Loader composition: /style concise returned ${JSON.stringify(execution?.result)}`)
  }

  // The assembled system prompt carries the model-visible style body.
  const assembly = await ctx.systemPrompt.assemble({ agent })
  const section = assembly.sections.find(entry => entry.name === 'output-style:selection')
  if (section === undefined || !section.text.includes('Output style: concise')) {
    throw new Error(`Loader composition: assembled sections missing the concise style (${JSON.stringify(assembly.sections.map(entry => entry.name))})`)
  }

  const summary = {
    service: 'outputRenderers',
    command: 'style',
    commands: commandNames,
    styleSection: section.name,
    styleApplied: section.text.includes('Output style: concise'),
  }
  process.stdout.write(`DSH_LOADER_RESULT ${JSON.stringify(summary)}\n`)
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
} finally {
  await ctx.fiber.dispose()
}
