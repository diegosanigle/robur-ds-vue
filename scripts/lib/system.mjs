// Lee el sistema entero (componentes, patrones y sus contratos) para los generadores:
// el catálogo, la documentación y, más adelante, el MCP.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseStories } from './stories.mjs'
import { root } from './tokens.mjs'
import { propsFromCode } from './vue-meta.mjs'

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

function read(kind, folder, suffix) {
  const dir = join(root, 'src', folder)
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((name) => existsSync(join(dir, name, `${name}.${suffix}.json`)))
    .sort()
    .map((name) => {
      const contract = JSON.parse(readFileSync(join(dir, name, `${name}.${suffix}.json`), 'utf8'))
      const stories = readFileSync(join(dir, name, `${name}.stories.ts`), 'utf8')
      const title = /title: '([^']+)'/.exec(stories)[1]
      return {
        ...contract,
        kind,
        // Las descripciones de las props viven en el código: aquí se juntan con el contrato.
        propDocs: Object.fromEntries(propsFromCode(folder, name).map(({ prop, description }) => [prop.name, description ?? ''])),
        stories: parseStories(stories).stories.map((s) => ({
          name: s.name,
          id: `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}--${kebab(s.name)}`,
          // La que enseña la documentación en vivo: tags: ['example'].
          example: /\btags\s*:\s*\[[^\]]*['"]example['"]/.test(s.body),
        })),
      }
    })
}

export const components = read('component', 'components', 'contract')
export const patterns = read('pattern', 'patterns', 'pattern')
