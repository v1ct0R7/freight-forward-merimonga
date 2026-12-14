// Renders the landing stills from the procedural scene (development route /skena).
// Usage: start the dev server (npm run dev), then: npm run stills
// Needs Python 3 with Pillow for WebP/JPEG encoding.
import { chromium } from '@playwright/test'
import { existsSync, mkdirSync, rmSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const BASE = process.env.STILLS_BASE ?? 'http://localhost:5000'
const OUT = new URL('../public/', import.meta.url).pathname
const TMP = join(tmpdir(), `dergesa-stills-${process.pid}`)
const executablePath = process.env.PW_CHROMIUM_PATH ?? (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined)

const LAND = [1920, 1080]
const PORT = [900, 1600]
const CARD = [960, 720]
const TALL = [1080, 1350]

/** name, query, size, formats */
const SHOTS = [
  ['stills/hero-0', 'p=0', LAND],
  ['stills/hero-0-portrait', 'p=0.02', PORT],
  ['stills/hero-2', 'p=0.72', LAND],
  ['stills/hero-2-portrait', 'p=0.72', PORT],
  ['stills/hero-3', 'p=0.97', LAND],
  ['stills/hero-3-portrait', 'p=0.97', PORT],
  ['stills/card-road', 'view=road', CARD],
  ['stills/card-road-wire', 'view=road&wire=1', CARD],
  ['stills/card-sea', 'view=sea', CARD],
  ['stills/card-sea-wire', 'view=sea&wire=1', CARD],
  ['stills/card-air', 'view=air', CARD],
  ['stills/card-air-wire', 'view=air&wire=1', CARD],
  ['stills/step-dock', 'view=dock', TALL],
  ['stills/step-dock-wire', 'view=dock&wire=1', TALL],
  ['stills/step-route', 'p=0.98', TALL],
  ['stills/terminal', 'p=0.52', LAND],
  ['stills/auth', 'p=0.56', LAND],
  ['stills/statement', 'p=0.76', LAND],
  ['og/share', 'p=0', [1200, 630]],
]

mkdirSync(TMP, { recursive: true })
const browser = await chromium.launch({ executablePath, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const jobs = []
for (const [name, query, [width, height]] of SHOTS) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
  // Hide the development "sample data" badge from the frames.
  await page.addInitScript(() => { window.__DERGESA_STILLS__ = true })
  await page.goto(`${BASE}/skena?${query}`)
  await page.waitForSelector('[data-ready]', { timeout: 90_000 })
  await page.waitForTimeout(400)
  const png = join(TMP, `${name.replace('/', '__')}.png`)
  await page.screenshot({ path: png })
  await page.close()
  jobs.push([png, join(OUT, name)])
  console.log('rendered', name)
}
await browser.close()

const py = `
import sys
from PIL import Image
for i in range(1, len(sys.argv), 2):
    src, dst = sys.argv[i], sys.argv[i + 1]
    im = Image.open(src).convert('RGB')
    if not dst.endswith('og/share'):
        im.save(dst + '.webp', 'WEBP', quality=72, method=6)
    im.save(dst + '.jpg', 'JPEG', quality=80, optimize=True, progressive=True)
`
for (const [, dst] of jobs) mkdirSync(join(dst, '..'), { recursive: true })
const r = spawnSync('python3', ['-c', py, ...jobs.flat()], { stdio: 'inherit' })
rmSync(TMP, { recursive: true, force: true })
process.exit(r.status ?? 1)
