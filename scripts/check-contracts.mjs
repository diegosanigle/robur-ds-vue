// Comprueba que el contrato de cada componente dice lo mismo que su código.
// Uso: node scripts/check-contracts.mjs
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { propProblems } from './lib/contract-props.mjs'
import { checkLifecycle } from './lib/lifecycle.mjs'
import { colorClasses, primitives, root, themes, typography } from './lib/tokens.mjs'
import { propsFromCode } from './lib/vue-meta.mjs'
import { checkBehavior } from './lib/specs.mjs'

const dir = join(root, 'src', 'components')
const REQUIRED = ['name', 'description', 'useWhen', 'avoidWhen', 'props', 'states', 'tokens', 'composes', 'rules', 'accessibility']
const errors = []
const VERSION = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version

// Qué clases de Tailwind delatan el uso de cada token.
const used = (pattern) => (code) => new RegExp(`(?<![\\w-])${pattern}(?![\\w-])`).test(code)
const detectors = {}
for (const name of Object.keys(themes.light)) detectors[name] = used(`(${colorClasses(name).join('|')})`)
for (const name of Object.keys(typography)) detectors[name] = used(`text-${name.slice(5)}`)
for (const name of Object.keys(primitives)) {
  if (name.startsWith('radius.')) detectors[name] = used(`rounded(-[a-z]{1,2})?-${name.slice(7)}`)
  if (name.startsWith('shadow.')) detectors[name] = used(`shadow-${name.slice(7)}`)
  if (/^(duration|ease)\./.test(name)) detectors[name] = used(name.replace('.', '-'))
}

const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort())
for (const name of readdirSync(dir).sort()) {
  const fail = (message) => errors.push(`${name}: ${message}`)
  const file = (suffix) => join(dir, name, suffix)

  for (const suffix of [`${name}.vue`, `${name}.stories.ts`, `${name}.contract.json`, 'index.ts']) {
    if (!existsSync(file(suffix))) fail(`falta ${suffix}`)
  }
  if (!existsSync(file(`${name}.contract.json`)) || !existsSync(file(`${name}.vue`))) continue

  const contract = JSON.parse(readFileSync(file(`${name}.contract.json`), 'utf8'))
  const code = readFileSync(file(`${name}.vue`), 'utf8')

  for (const key of REQUIRED) if (!(key in contract)) fail(`al contrato le falta "${key}"`)
  if (contract.name !== name) fail(`el contrato se llama "${contract.name}"`)
  // Comportamiento: una frase por estado, y qué pasa al pulsar, con contenido límite y al fallar.
  for (const message of checkBehavior(contract)) fail(message)
  for (const message of checkLifecycle(contract, 'component', VERSION)) errors.push(message)

  // Props: mismos nombres, tipos, valores, obligatoriedad y valores por defecto.
  const fromCode = propsFromCode('components', name)
  for (const problem of propProblems(fromCode, contract.props)) fail(problem)
  for (const { prop, description, event } of fromCode) {
    if (!description) fail(`${prop.name === 'children' ? 'el slot por defecto' : event ? `el evento de "${prop.name}"` : `la prop "${prop.name}"`} no tiene comentario en el código`)
  }

  // Tokens: los que el código usa de verdad.
  const usedTokens = Object.keys(detectors).filter((token) => detectors[token](code))
  const declaredTokens = contract.tokens ?? []
  for (const token of usedTokens) if (!declaredTokens.includes(token)) fail(`usa el token ${token} y el contrato no lo declara`)
  for (const token of declaredTokens) if (!usedTokens.includes(token)) fail(`el contrato declara el token ${token} y el código no lo usa`)

  // Composición: los componentes del sistema que importa.
  const imported = [...code.matchAll(/from '\.\.\/(\w+)'/g)].map((m) => m[1])
  if (!same(imported, contract.composes ?? [])) fail(`importa [${imported}] y el contrato declara composes [${contract.composes}]`)

  // Una story por cada valor de variant.
  const stories = readFileSync(file(`${name}.stories.ts`), 'utf8')
  const variant = fromCode.find(({ prop }) => prop.name === 'variant')?.prop
  for (const value of variant?.values ?? []) {
    if (value !== variant.default && !stories.includes(`variant: '${value}'`)) fail(`la variante "${value}" no tiene story`)
  }
}

if (errors.length) {
  console.error(`Contratos: ${errors.length} problema(s)\n- ${errors.join('\n- ')}`)
  process.exit(1)
}
console.log(`Contratos: ${readdirSync(dir).length} componentes, todos coinciden con su código.`)
