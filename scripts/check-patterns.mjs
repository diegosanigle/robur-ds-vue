// Comprueba los patrones: que solo combinan componentes del sistema y que su contrato dice la verdad.
// Uso: node scripts/check-patterns.mjs
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { propProblems } from './lib/contract-props.mjs'
import { codeFiles, layerProblems } from './lib/layer.mjs'
import { checkLifecycle } from './lib/lifecycle.mjs'
import { root } from './lib/tokens.mjs'
import { propsFromCode } from './lib/vue-meta.mjs'

const dir = join(root, 'src', 'patterns')
const REQUIRED = ['name', 'description', 'useWhen', 'avoidWhen', 'props', 'components', 'rules', 'accessibility']
const errors = []
const VERSION = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version
const names = existsSync(dir) ? readdirSync(dir).sort() : []
const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort())

for (const name of names) {
  const fail = (message) => errors.push(`${name}: ${message}`)
  const file = (suffix) => join(dir, name, suffix)
  for (const suffix of [`${name}.vue`, `${name}.stories.ts`, `${name}.pattern.json`, 'index.ts']) {
    if (!existsSync(file(suffix))) fail(`falta ${suffix}`)
  }
  if (!existsSync(file(`${name}.pattern.json`)) || !existsSync(file(`${name}.vue`))) continue

  const contract = JSON.parse(readFileSync(file(`${name}.pattern.json`), 'utf8'))
  const code = readFileSync(file(`${name}.vue`), 'utf8')

  for (const key of REQUIRED) if (!(key in contract)) fail(`al contrato le falta "${key}"`)
  if (contract.name !== name) fail(`el contrato se llama "${contract.name}"`)
  for (const message of checkLifecycle(contract, 'pattern', VERSION)) errors.push(message)

  // Todo el código de la carpeta: un segundo fichero cumple las mismas reglas.
  const files = codeFiles(join(dir, name)).map((path) => ({ path, text: readFileSync(file(path), 'utf8') }))
  const imported = [...new Set(files.flatMap(({ text }) => [...text.matchAll(/from '(?:\.\.\/)+components\/(\w+)'/g)].map((m) => m[1])))]
  if (!same(imported, contract.components ?? [])) fail(`importa [${imported}] y el contrato declara components [${contract.components}]`)
  if (!imported.length) fail('no usa ningún componente del sistema')

  for (const { path, text } of files) for (const problem of layerProblems(text)) fail(`${path}: ${problem}`)

  // Props, eventos (onX) y slot por defecto (children), con los nombres neutros del contrato.
  const fromCode = propsFromCode('patterns', name)
  for (const problem of propProblems(fromCode, contract.props)) fail(problem)
  for (const { prop, description } of fromCode) if (!description) fail(`"${prop.name}" no tiene comentario`)
}

if (errors.length) {
  console.error(`Patrones: ${errors.length} problema(s)\n- ${errors.join('\n- ')}`)
  process.exit(1)
}
console.log(`Patrones: ${names.length} patrones, todos combinan solo componentes del sistema.`)
