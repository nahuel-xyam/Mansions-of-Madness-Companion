import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import type { DetailItem, Rule } from '../src/types'

// Pure data checks: no browser needed, so they run once (in the "en" project).
test.beforeEach(() => test.skip(test.info().project.name !== 'en', 'data checks run once'))

const dir = new URL('../src/data/rules/', import.meta.url)
const rules: Rule[] = readdirSync(dir)
  .filter((f) => f.endsWith('.json'))
  .flatMap((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as Rule[])
const ids = new Set(rules.map((r) => r.id))

const shape = (items: DetailItem[]): unknown[] => items.map((i) => (typeof i === 'string' ? 0 : shape(i.items)))
const texts = (items: DetailItem[]): string[] =>
  items.flatMap((i) => (typeof i === 'string' ? [i] : [i.text, ...texts(i.items)]))

test('rule ids are unique', () => {
  const seen = new Set<string>()
  const dupes = rules.map((r) => r.id).filter((id) => seen.size === seen.add(id).size)
  expect(dupes).toEqual([])
})

test('every related id exists', () => {
  const broken = rules.flatMap((r) => r.related.filter((id) => !ids.has(id)).map((id) => `${r.id} → ${id}`))
  expect(broken).toEqual([])
})

test('English and Spanish have the same structure', () => {
  const bad = rules.flatMap((r) => {
    const out: string[] = []
    if (!r.title.en || !r.title.es || !r.summary.en || !r.summary.es) out.push(`${r.id}: title/summary`)
    if (r.body.en.length !== r.body.es.length) out.push(`${r.id}: body`)
    if (r.detail && JSON.stringify(shape(r.detail.en)) !== JSON.stringify(shape(r.detail.es))) out.push(`${r.id}: detail`)
    if (r.detail && !r.sources?.length) out.push(`${r.id}: detail without a source`)
    const empty = [...r.body.en, ...r.body.es, ...texts(r.detail?.en ?? []), ...texts(r.detail?.es ?? [])].some((t) => !t.trim())
    if (empty) out.push(`${r.id}: empty text`)
    return out
  })
  expect(bad).toEqual([])
})

test('every Rules Reference topic is covered by a rule', () => {
  const doc = readFileSync(new URL('../docs/rules-coverage.md', import.meta.url), 'utf8')
  const rows = [...doc.matchAll(/^\| (.+?) \| (\d+) \| ([a-z0-9-]+) \|$/gm)]
  expect(rows.length).toBeGreaterThan(90)
  expect(rows.map((m) => m[3]).filter((id) => !ids.has(id))).toEqual([])
  // Covered rules cite the Rules Reference
  const uncited = [...new Set(rows.map((m) => m[3]))].filter((id) => !rules.find((r) => r.id === id)?.sources?.some((s) => s.doc === 'rr'))
  expect(uncited).toEqual([])
})
