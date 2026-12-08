import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { validate } from './validate.mjs'
import { root } from './tokens.mjs'

const deprecation = { since: '1.1.0', replacement: 'Chip', removeIn: '2.0.0', reason: 'Se solapa con Chip.' }
// Los datos reales del MCP, con una pieza obsoleta, una prop obsoleta y un valor obsoleto inventados.
function data() {
  const real = JSON.parse(readFileSync(join(root, 'mcp', 'data.json'), 'utf8'))
  real.components.Badge = { name: 'Badge', since: '1.0.0', deprecated: deprecation, props: [{ name: 'tone', type: 'string', since: '1.0.0' }] }
  const button = real.components.Button
  button.props = button.props.map((p) =>
    p.name === 'variant' ? { ...p, deprecatedValues: { text: { ...deprecation, replacement: 'variant=secondary' } } } : p.name === 'fullWidth' ? { ...p, deprecated: { ...deprecation, replacement: null } } : p,
  )
  return real
}
const warnings = (code, rule) => validate(code, data()).filter((i) => i.rule === rule)

test('usar una pieza obsoleta da un aviso con su sustituto y cuándo desaparece', () => {
  const issues = validate('<template><Badge tone="ok" /></template>', data())
  const found = issues.filter((i) => i.rule === 'deprecated-component')
  assert.equal(found.length, 1)
  assert.equal(found[0].severity, 'warning')
  assert.match(found[0].message, /Chip/)
  assert.match(found[0].message, /2\.0\.0/)
  assert.equal(issues.filter((i) => i.severity === 'error').length, 0)
})

test('usar un valor obsoleto da un aviso', () => {
  const found = warnings('<template><Button variant="text">Editar</Button></template>', 'deprecated-value')
  assert.equal(found.length, 1)
  assert.match(found[0].message, /variant=secondary/)
})

test('usar una prop obsoleta da un aviso, aunque no tenga sustituto', () => {
  const found = warnings('<template><Button full-width>Guardar sesión</Button></template>', 'deprecated-prop')
  assert.equal(found.length, 1)
  assert.match(found[0].message, /fullWidth/)
})

test('sin nada obsoleto no hay avisos de obsoleto', () => {
  const issues = validate('<template><Button variant="primary">Guardar sesión</Button></template>', data())
  assert.equal(issues.filter((i) => i.rule.startsWith('deprecated-')).length, 0)
})
