/*
 * Resolves a real photo for every place, chapter, trail and waypoint and writes
 * src/data/photos.json. Run it whenever you add content:
 *
 *   node scripts/fetch-photos.mjs
 *
 * Strategy per entity:
 *   1. an explicit `wiki` article title  → that article's lead image
 *   2. no title, but we have coordinates → nearest usable file on Wikimedia
 *      Commons within 4 km
 *   3. nothing usable → left out, and the app draws a procedural card instead
 *
 * Everything comes from Wikimedia, so every image carries an author and a
 * licence, which we store alongside the URL and render in the app.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { PLACES } from '../src/data/places.ts'
import { AREAS } from '../src/data/areas.ts'
import { ROUTES } from '../src/data/routes.ts'
import { OPTIONS } from '../src/data/options.ts'

const UA = 'ruta-salvaje/1.0 (personal trip planner; contact: github.com/jasoromir)'
const OUT = 'src/data/photos.json'
const FORCE = process.argv.includes('--force')
/**
 * photos.json is a CACHE, not a snapshot. Wikimedia throttles hard and a
 * throttled batch looks like "this article has no image", so a fresh run must
 * only ever ADD to what we already resolved. Run it a few times to converge;
 * pass --force to start from nothing.
 */
const existing = !FORCE && existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {}
const WIDTH = 1000
const BAD_EXT = /\.(svg|tif|tiff|pdf|webm|ogv|djvu|xcf|mid|wav)$/i
const BAD_NAME = /(map|flag|coat.of.arms|logo|seal|escudo|bandera|mapa|locator|diagram|chart|panorama.of.the.world|icon)/i

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * Drop the tracking query the API appends. Do NOT rewrite an original URL into
 * a /thumb/ one: MediaWiki refuses to upscale, so a file whose original is
 * already under WIDTH px 404s if you ask for a bigger thumbnail. When
 * imageinfo returns the original as the thumbnail it is telling us the file is
 * already small enough.
 */
const cleanUrl = (raw) => (raw ? raw.split('?')[0] : raw)

const usableFile = (name) => !!name && !BAD_EXT.test(name) && !BAD_NAME.test(name)

async function api(host, params) {
  const url = new URL(`https://${host}/w/api.php`)
  for (const [k, v] of Object.entries({ format: 'json', formatversion: 2, origin: '*', ...params })) {
    url.searchParams.set(k, v)
  }
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'Api-User-Agent': UA, 'User-Agent': UA } })
      if (res.status === 429 || res.status >= 500) {
        await sleep(600 * (attempt + 1))
        continue
      }
      if (!res.ok) {
        console.warn(`  ! ${host} ${res.status} for ${params.action}/${params.prop ?? params.list}`)
        return null
      }
      const json = await res.json()
      if (json.error) console.warn(`  ! api error: ${json.error.code} ${json.error.info}`)
      return json
    } catch (err) {
      if (attempt === 3) console.warn(`  ! network: ${String(err).slice(0, 120)}`)
      await sleep(600 * (attempt + 1))
    }
  }
  return null
}

const norm = (t) => t.replace(/_/g, ' ').trim()

/**
 * article title → { file, url } for its lead image.
 * pageimages hands us a ready thumbnail, so we never have to guess a URL.
 * Titles come back normalised and possibly redirected, so we walk the chain
 * backwards to recover exactly the string we asked for.
 */
async function leadImages(titles) {
  const out = new Map()
  for (let i = 0; i < titles.length; i += 10) {
    const batch = titles.slice(i, i + 10)
    const askedByNorm = new Map(batch.map((t) => [norm(t), t]))
    let cont = {}
    for (let page = 0; page < 5; page++) {
      const d = await api('en.wikipedia.org', {
        action: 'query',
        prop: 'pageimages',
        piprop: 'thumbnail|name',
        pithumbsize: WIDTH,
        redirects: 1,
        titles: batch.join('|'),
        ...cont,
      })
      if (!d) break
      const redirFrom = new Map((d.query?.redirects ?? []).map((r) => [r.to, r.from]))
      const normFrom = new Map((d.query?.normalized ?? []).map((x) => [x.to, x.from]))
      for (const p of d.query?.pages ?? []) {
        if (p.missing || !usableFile(p.pageimage)) continue
        let t = p.title
        if (redirFrom.has(t)) t = redirFrom.get(t)
        if (normFrom.has(t)) t = normFrom.get(t)
        const asked = askedByNorm.get(norm(t))
        if (!asked) continue
        out.set(asked, { file: p.pageimage, url: cleanUrl(p.thumbnail?.source) })
      }
      if (!d.continue) break
      cont = d.continue
      await sleep(150)
    }
    await sleep(400)
  }
  return out
}

/**
 * File: name → { url, credit, license, page }.
 * Most files live on Commons, but a few are uploaded locally to en.wikipedia,
 * so we ask both hosts.
 */
async function fileInfo(names) {
  const out = new Map()
  const strip = (v) =>
    v ? String(v.value).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 90) : undefined

  async function pass(host, list) {
    const missing = []
    for (let i = 0; i < list.length; i += 20) {
      const batch = list.slice(i, i + 20)
      const d = await api(host, {
        action: 'query',
        prop: 'imageinfo',
        iiprop: 'url|extmetadata',
        iiurlwidth: WIDTH,
        titles: batch.map((n) => `File:${n}`).join('|'),
      })
      const seen = new Set()
      for (const p of d?.query?.pages ?? []) {
        const name = p.title.replace(/^File:/, '')
        const ii = p.imageinfo?.[0]
        if (!ii) continue
        seen.add(name)
        const meta = ii.extmetadata ?? {}
        out.set(name, {
          url: cleanUrl(ii.thumburl ?? ii.url),
          credit: strip(meta.Artist) ?? strip(meta.Credit),
          license: strip(meta.LicenseShortName),
          page: ii.descriptionurl,
        })
      }
      for (const n of batch) if (!seen.has(n) && !out.has(n)) missing.push(n)
      await sleep(120)
    }
    return missing
  }

  const list = [...new Set(names)]
  const left = await pass('commons.wikimedia.org', list)
  if (left.length) await pass('en.wikipedia.org', left)
  return out
}

/** nearest usable Commons file to a coordinate */
async function nearbyFile([lng, lat], hint = '') {
  const d = await api('commons.wikimedia.org', {
    action: 'query',
    list: 'geosearch',
    gscoord: `${lat}|${lng}`,
    gsradius: 4000,
    gslimit: 40,
    gsnamespace: 6,
  })
  const hits = (d?.query?.geosearch ?? [])
    .map((h) => h.title.replace(/^File:/, ''))
    .filter(usableFile)
  if (!hits.length) return null
  const words = hint.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3)
  hits.sort((a, b) => score(b) - score(a))
  function score(n) {
    const l = n.toLowerCase()
    return words.reduce((s, w) => s + (l.includes(w) ? 2 : 0), 0)
  }
  await sleep(120)
  return hits[0]
}

// ── collect every entity that wants a photo ───────────────────────
const targets = []
for (const a of AREAS) targets.push({ key: `area:${a.id}`, wiki: a.wiki, at: a.center, hint: a.name })
for (const p of PLACES) targets.push({ key: `place:${p.id}`, wiki: p.wiki, at: p.at, hint: p.name, explicit: p.photo })
for (const o of OPTIONS) targets.push({ key: `option:${o.id}`, wiki: o.wiki, at: o.at, hint: o.name })
for (const r of ROUTES) {
  if (r.kind !== 'hike') continue
  targets.push({ key: `route:${r.id}`, wiki: r.wiki, at: r.coords[Math.floor(r.coords.length / 2)], hint: r.name })
  ;(r.highlights ?? []).forEach((h, i) => {
    targets.push({ key: `hl:${r.id}:${i}`, wiki: h.wiki, at: h.at, hint: h.name })
  })
}

console.log(`resolving ${targets.length} images…`)

// only chase what we do not already have
const pending = targets.filter((t) => FORCE || !existing[t.key])
console.log(`  ${Object.keys(existing).length} already cached, ${pending.length} to resolve`)

// step 1: article lead images
const wanted = [...new Set(pending.filter((t) => t.wiki && !t.explicit).map((t) => t.wiki))]
const leads = await leadImages(wanted)
console.log(`  ${leads.size}/${wanted.length} wiki titles resolved to a lead image`)
const unresolved = wanted.filter((w) => !leads.has(w))
if (unresolved.length) console.log('  no article image for:', unresolved.join(', '))

// step 2: geosearch for everything still missing
const needGeo = pending.filter((t) => !t.explicit && (!t.wiki || !leads.has(t.wiki)))
console.log(`  geosearching ${needGeo.length} without a usable article…`)
const geo = new Map()
let n = 0
for (const t of needGeo) {
  const f = await nearbyFile(t.at, t.hint)
  if (f) geo.set(t.key, f)
  if (++n % 20 === 0) console.log(`    ${n}/${needGeo.length}`)
}
console.log(`  ${geo.size}/${needGeo.length} found nearby on Commons`)

// step 3: attribution for every file we are going to use
const files = [...[...leads.values()].map((l) => l.file), ...geo.values()].filter(Boolean)
const info = await fileInfo(files)
console.log(`  ${info.size}/${new Set(files).size} files resolved to URLs + credit`)

// ── write ─────────────────────────────────────────────────────────
const photos = { ...existing }
const misses = []
for (const t of pending) {
  if (t.explicit) {
    photos[t.key] = { url: t.explicit }
    continue
  }
  const lead = t.wiki ? leads.get(t.wiki) : undefined
  const file = lead?.file ?? geo.get(t.key)
  const meta = file ? info.get(file) : undefined
  // prefer the imageinfo thumbnail (it carries credit), fall back to the
  // pageimages thumbnail so an image is never lost to a missing File: record
  const url = meta?.url ?? lead?.url
  if (url) photos[t.key] = { url, credit: meta?.credit, license: meta?.license, page: meta?.page }
  else misses.push(t.key)
}

// verify every URL actually serves an image before committing it.
// upload.wikimedia.org throttles hard and dislikes HEAD, so: small
// concurrency, a 1-byte ranged GET, and only ever drop on a definite 404.
const fresh = Object.keys(photos).filter((k) => !existing[k])
console.log(`\nverifying ${fresh.length} new urls…`)
const entries = fresh.map((k) => [k, photos[k]])
const dead = []
let cursor = 0
async function verifier() {
  while (cursor < entries.length) {
    const [key, ref] = entries[cursor++]
    let status = 0
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(ref.url, {
          headers: { 'User-Agent': UA, Range: 'bytes=0-0' },
        })
        status = res.status
        await res.arrayBuffer().catch(() => {})
        if (status === 429 || status >= 500) {
          await sleep(900 * (attempt + 1))
          continue
        }
        break
      } catch {
        await sleep(600 * (attempt + 1))
      }
    }
    if (status === 404 || status === 403) dead.push(key)
    await sleep(60)
  }
}
await Promise.all(Array.from({ length: 5 }, verifier))
for (const key of dead) {
  delete photos[key]
  misses.push(key)
}
console.log(`  ${dead.length} dead url(s)${dead.length ? ': ' + dead.join(', ') : ''}`)

writeFileSync(OUT, JSON.stringify(Object.fromEntries(Object.keys(photos).sort().map((k) => [k, photos[k]])), null, 1) + '\n')
const stillMissing = targets.filter((t) => !photos[t.key]).map((t) => t.key)
console.log(
  `\nwrote ${OUT} — ${Object.keys(photos).length}/${targets.length} images (+${fresh.length} this run), ${stillMissing.length} still without one`,
)
if (stillMissing.length) console.log('no image:', stillMissing.join(', '))
