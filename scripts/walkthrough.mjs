// Visual smoke test: walks every screen at a phone viewport and reports console noise.
// node scripts/walkthrough.mjs [baseUrl]
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const BASE = process.argv[2] ?? 'http://localhost:5199/jason_travel_app/'
const OUT = '/tmp/rs'
mkdirSync(OUT, { recursive: true })

const issues = []
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') issues.push(`${m.type()}: ${m.text()}`)
})
page.on('pageerror', (e) => issues.push(`pageerror: ${e.message}`))

async function shot(name, scroll = 0) {
  if (scroll) await page.evaluate((y) => window.scrollTo(0, y), scroll)
  await page.waitForTimeout(2600)
  await page.screenshot({ path: `${OUT}/${name}.png` })
  console.log('·', name)
}

async function go(hash) {
  await page.goto(BASE + hash)
  await page.waitForLoadState('networkidle').catch(() => {})
}

await go('')
await shot('01-overview')
await shot('02-overview-chapters', 900)
await shot('03-overview-deep', 1900)

await go('#/today')
await shot('00-today')
await go('#/near')
await shot('00b-near')
await go('#/kit')
await shot('00c-kit')
await go('#/area/eje-cafetero')
await shot('04-area')
await shot('05-area-trails', 760)

await go('#/area/tayrona')
await shot('06-area-tayrona', 620)

await go('#/day/11')
await shot('07-day')
await shot('08-day-timeline', 700)

await go('#/day/20')
await shot('08b-day20', 640)

await go('#/place/cp-trek')
await shot('09-place')
await shot('10-place-notes', 700)

await go('#/route/trek-ciudad-perdida')
await shot('11-route')
await shot('12-route-fee', 620)
await shot('12b-route-waypoints', 1500)

await go('#/route/hike-quebrada-valencia')
await shot('13-route-valencia', 480)

await go('#/transport')
await shot('13b-transport')
await shot('13c-transport-list', 700)
await shot('13d-transport-deep', 1500)

await go('#/discover')
await shot('14-discover')
const stars = page.locator('button[aria-label="Add to shortlist"]')
console.log('  shortlist buttons:', await stars.count())
if ((await stars.count()) >= 2) {
  await stars.nth(0).click()
  await page.waitForTimeout(300)
  await page.locator('button[aria-label="Add to shortlist"]').nth(0).click()
  await page.waitForTimeout(500)
}
await shot('15-discover-starred', 600)
await page.locator('button', { hasText: /studio/i }).first().click()
await shot('16-studio')
await shot('17-studio-seq', 950)

await go('#/budget')
await shot('18-budget')
await shot('19-budget-cats', 900)
await shot('20-budget-log', 1900)

await go('#/timeline')
await shot('21-timeline')
await shot('22-timeline-scroll', 900)

await go('#/settings')
await shot('23-settings')
await shot('24-settings-prep', 900)

await browser.close()

console.log('\n=== console issues ===')
const seen = new Set()
for (const i of issues) {
  if (!seen.has(i)) {
    seen.add(i)
    console.log(i.slice(0, 260))
  }
}
console.log('unique:', seen.size, 'total:', issues.length)
