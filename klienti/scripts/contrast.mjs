// Prints WCAG 2.x contrast ratios for the colour pairs the interface uses.
// Usage: node scripts/contrast.mjs > docs/contrast-table.md
const C = {
  white: '#ffffff', ink: '#121416', graphite: '#2a2d30', nardo: '#686a6c', 'nardo-deep': '#4d5053',
  fog: '#f3f4f4', mist: '#dddfe0', steel: '#a9acaf', signal: '#ff6a2b', 'signal-deep': '#c2410c',
  success: '#1b7f4b', danger: '#b3261e', 'danger-soft': '#ffb4a8',
}
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const hex = (a) => '#' + a.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
const over = (top, alpha, bottom) => hex(rgb(top).map((v, i) => v * alpha + rgb(bottom)[i] * (1 - alpha)))
const lum = (h) => {
  const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }

const PAIRS = [
  ['Body text', 'ink', 'white'],
  ['Body text on fog sections', 'ink', 'fog'],
  ['Secondary text', 'nardo-deep', 'white'],
  ['Secondary text on fog', 'nardo-deep', 'fog'],
  ['Hints, placeholders', 'nardo', 'white'],
  ['Input borders (non-text, 3:1)', 'nardo', 'white'],
  ['Orange text on light (signal-deep)', 'signal-deep', 'white'],
  ['Orange text on fog', 'signal-deep', 'fog'],
  ['Text on orange buttons (ink)', 'ink', 'signal'],
  ['White text on ink', 'white', 'ink'],
  ['White text on graphite', 'white', 'graphite'],
  ['White text on nardo (service cards)', 'white', 'nardo'],
  ['White text on nardo-deep (portal sidebar)', 'white', 'nardo-deep'],
  ['Steel text on ink', 'steel', 'ink'],
  ['Orange accent on ink', 'signal', 'ink'],
  ['Success text', 'success', 'white'],
  ['Error text', 'danger', 'white'],
  ['Error text on dark', 'danger-soft', 'ink'],
]
const ALPHA = [
  ['White 90 % on ink', ['white', 0.9, 'ink'], 'ink'],
  ['White 80 % on ink', ['white', 0.8, 'ink'], 'ink'],
  ['White 70 % on ink', ['white', 0.7, 'ink'], 'ink'],
  ['Glass dark: white on ink 65 % over signal', null, ['ink', 0.65, 'signal']],
  ['Glass dark: white on ink 65 % over white (worst backdrop: light map)', null, ['ink', 0.65, 'white']],
  ['Glass light: ink on white 60 % over ink (worst backdrop)', null, ['white', 0.6, 'ink']],
]
const glassWhite = over(C.ink, 0.65, C.white)
const rows = PAIRS.map(([use, fg, bg]) => [use, fg, bg, ratio(C[fg], C[bg])])
for (const [use, f, b] of ALPHA) {
  if (f) { const fg = over(C[f[0]], f[1], C[f[2]]); rows.push([use, `${f[0]} ${f[1] * 100} %`, b, ratio(fg, C[b])]) }
  else {
    const bg = over(C[b[0]], b[1], C[b[2]])
    const fg = use.includes('ink on') ? C.ink : C.white
    rows.push([use, use.includes('ink on') ? 'ink' : 'white', `${b[0]} ${b[1] * 100} % over ${b[2]} (${bg})`, ratio(fg, bg)])
  }
}
for (const a of [0.85, 0.8, 0.7]) rows.push([`Glass dark: white ${a * 100} % on ink 65 % over white`, `white ${a * 100} %`, `glass over white (${glassWhite})`, ratio(over(C.white, a, glassWhite), glassWhite)])
console.log('| Use | Foreground | Background | Ratio | AA normal text (4.5) | AA large / UI (3.0) |')
console.log('|---|---|---|---|---|---|')
for (const [use, fg, bg, r] of rows) console.log(`| ${use} | ${fg} | ${bg} | ${r.toFixed(2)}:1 | ${r >= 4.5 ? 'pass' : 'fail'} | ${r >= 3 ? 'pass' : 'fail'} |`)
