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
const CARD = [1600, 1000]
const TALL = [1080, 1350]

/** name, query, size */
const SHOTS = [
  ['stills/hero-0', 'p=0', LAND],
  ['stills/hero-0-portrait', 'p=0', PORT],
  ['stills/hero-1', 'p=0.42', LAND],
  ['stills/hero-1-portrait', 'p=0.42', PORT],
  ['stills/hero-2', 'p=0.98', LAND],
  ['stills/hero-2-portrait', 'p=0.98', PORT],
  ['stills/card-road', 'view=road', CARD],
  ['stills/card-sea', 'world=sea', CARD],
  ['stills/card-air', 'world=air', CARD],
  ['stills/step-load', 'view=load', TALL],
  ['stills/step-route', 'view=route', TALL],
  ['stills/night', 'view=night', LAND],
  ['og/share', 'view=front', [1200, 630]],
]

mkdirSync(TMP, { recursive: true })
// The graphics card when there is one; set STILLS_SOFTWARE=1 on a machine without it.
const gpu = process.env.STILLS_SOFTWARE ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=gl', '--enable-gpu']
const browser = await chromium.launch({ executablePath, args: [...gpu, '--ignore-gpu-blocklist'] })
const jobs = []

async function render([name, query, [width, height]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
  // Hide the development "sample data" badge from the frames.
  await page.addInitScript(() => { window.__DERGESA_STILLS__ = true })
  await page.goto(`${BASE}/skena?${query}`)
  await page.waitForSelector('[data-ready]', { timeout: 30_000 })
  await page.waitForTimeout(400)
  const png = join(TMP, `${name.replace('/', '__')}.png`)
  await page.screenshot({ path: png })
  await page.close()
  jobs.push([png, join(OUT, name)])
  console.log('rendered', name)
}

for (let i = 0; i < SHOTS.length; i += 3) await Promise.all(SHOTS.slice(i, i + 3).map(render))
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
