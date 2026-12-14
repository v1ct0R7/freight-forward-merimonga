// Checks that every static translation key used in src exists in every language,
// and that sq and en have the same keys. Dynamic keys (template strings) are listed
// by prefix so a reviewer can confirm them.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'

const root = new URL('../src/', import.meta.url).pathname
const langs = ['sq', 'en']

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p, out)
    else if (['.js', '.jsx'].includes(extname(p)) && !p.includes('.test.')) out.push(p)
  }
  return out
}

function flatten(obj, prefix = '', out = new Set()) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object') flatten(v, key, out)
    else out.add(key.replace(/_(one|other|few|many|zero|two)$/, ''))
  }
  return out
}

const dict = {}
for (const lng of langs) {
  const dir = join(root, 'locales', lng)
  let merged = {}
  try {
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
      merged = { ...merged, ...JSON.parse(readFileSync(join(dir, f), 'utf8')) }
    }
  } catch { /* missing language folder */ }
  dict[lng] = flatten(merged)
}

const used = new Map()
const dynamic = new Set()
const re = /\b(?:t|i18n\.t|i18nKey=)\(?\s*['"`]([a-zA-Z][\w.-]*(?:\$\{[^}]+\}[\w.-]*)*)['"`]/g
for (const file of walk(root)) {
  const src = readFileSync(file, 'utf8')
  for (const m of src.matchAll(re)) {
    const key = m[1]
    if (key.includes('${')) dynamic.add(key.split('${')[0])
    else if (key.includes('.')) used.set(key, file.replace(root, ''))
  }
  // keys referenced as string constants: 'v.xxx', 'w.xxx', labelKey: '...'
  for (const m of src.matchAll(/(?:error|message|labelKey|key|titleKey|bodyKey):\s*['"]((?:v|w)\.[\w.]+)['"]/g)) {
    used.set(m[1], file.replace(root, ''))
  }
}

let problems = 0
for (const lng of langs) {
  for (const [key, file] of used) {
    if (!dict[lng].has(key) && ![...dict[lng]].some((k) => k.startsWith(key + '.'))) {
      console.log(`[${lng}] missing ${key}  (${file})`)
      problems++
    }
  }
}
for (const k of dict.sq) if (!dict.en.has(k)) { console.log(`[en] not translated ${k}`); problems++ }
for (const k of dict.en) if (!dict.sq.has(k)) { console.log(`[sq] extra key only in en ${k}`); problems++ }
for (const p of dynamic) {
  if (![...dict.sq].some((k) => k.startsWith(p))) { console.log(`[sq] no keys for dynamic prefix ${p}`); problems++ }
}
console.log(`${used.size} static keys, ${dynamic.size} dynamic prefixes, ${problems} problems`)
process.exit(problems ? 1 : 0)
