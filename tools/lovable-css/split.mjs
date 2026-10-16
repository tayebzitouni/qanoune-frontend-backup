// Shadow roots ignore @property, and Tailwind v4 relies on it to give its
// --tw-* variables initial values (shadows, rings, gradients, transforms).
// Registrations are document-wide, so they are split out and loaded by
// LvRoot into the main document; the rest stays inside the shadow root.
import { readFileSync, writeFileSync } from 'node:fs'

const dir = new URL('../../public/lovable/', import.meta.url)
const css = readFileSync(new URL('lv.css', dir), 'utf8')
const props = css.match(/@property[^{]+\{[^}]*\}/g) ?? []
writeFileSync(new URL('lv-props.css', dir), `${props.join('\n')}\n`)
console.log(`lv.css ${css.length} bytes, lv-props.css ${props.length} registrations`)
