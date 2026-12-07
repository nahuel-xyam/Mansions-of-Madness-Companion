import { expect, test, type Page } from '@playwright/test'

// Fail any test on uncaught exceptions or console errors (a blank screen usually shows up only here).
test.beforeEach(async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (err) => problems.push(`pageerror: ${err.message}`))
  page.on('console', (msg) => {
    if (msg.type() === 'error') problems.push(`console: ${msg.text()}`)
  })
  ;(page as Page & { problems: string[] }).problems = problems
})

test.afterEach(async ({ page }) => {
  expect((page as Page & { problems: string[] }).problems).toEqual([])
})

const isEs = (locale?: string) => locale?.startsWith('es')

test('home renders in the browser language', async ({ page }, info) => {
  await page.goto('./')
  const es = isEs(info.project.use.locale)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(es ? /Mansiones de la Locura/ : /Mansions of Madness/)
  await expect(page.locator('.tile')).toHaveCount(7)
})

test('navigates through every section via the bottom nav', async ({ page }, info) => {
  const es = isEs(info.project.use.locale)
  await page.goto('./')
  const nav = page.locator('.bottomnav')
  const steps = es
    ? [['Reglas', 'Reglas'], ['Monstruos', 'Monstruos'], ['Investigadores', 'Investigadores'], ['Escenarios', 'Escenarios'], ['Inicio', null]]
    : [['Rules', 'Rules'], ['Monsters', 'Monsters'], ['Investigators', 'Investigators'], ['Scenarios', 'Scenarios'], ['Home', null]]
  for (const [link, heading] of steps) {
    await nav.getByRole('link', { name: link! }).click()
    if (heading) await expect(page.getByRole('heading', { level: 2 })).toHaveText(heading)
    else await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  }
})

test('rules search works across languages and opens a detail page', async ({ page }) => {
  await page.goto('./#/rules')
  await page.getByRole('searchbox').fill('evade')
  // In Spanish mode the English term still finds the rule (titles are searched in both languages)
  const row = page.locator('.rule-row', { hasText: /Evade Check|Tirada de Evasión/ })
  await expect(row).toHaveCount(1)
  await row.click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(/Evade Check|Tirada de Evasión/)
  // Related rule links navigate too
  await page.locator('.related .chip').first().click()
  await expect(page).toHaveURL(/#\/rules\/(?!evade-check)/)
})

test('search puts the best title match first', async ({ page }) => {
  await page.goto('./#/rules')
  await page.getByRole('searchbox').fill('fire')
  // Fire itself first, ahead of Set Fire Action and the rules that only mention fire (in either language)
  await expect(page.locator('.rule-row .rule-title').first()).toHaveText(/^(Fire|Fuego)/)
  await page.getByRole('searchbox').fill('set fire')
  await expect(page.locator('.rule-row .rule-title').first()).toHaveText(/^(Set Fire Action|Prender Fuego)/)
  await page.goto('./#/search?q=fire')
  await expect(page.locator('.search-hit').first()).toContainText(/Fire|Fuego/)
})

test('a rule switches to the full Rules Reference text, and the choice is remembered', async ({ page }, info) => {
  const es = isEs(info.project.use.locale)
  await page.goto('./#/rules/attack-action')
  const toggle = page.locator('.rule-view')
  await expect(toggle.getByRole('button', { name: es ? 'Resumen' : 'Summary' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.rule-full')).toHaveCount(0)
  await toggle.getByRole('button', { name: es ? 'Detallado' : 'Detailed' }).click()
  const full = page.locator('.rule-full')
  await expect(full).toContainText(es ? /Elegir el tipo de ataque/i : /Select Attack Type/i)
  await expect(full.locator('.detail-list .detail-list').first()).toBeVisible() // nested sub-cases
  await expect(full).toContainText(es ? /Guía de referencia.*p\. 4/ : /Rules Reference.*p\. 4/)
  // Remembered after a reload and on another rule
  await page.reload()
  await expect(page.locator('.rule-full')).toBeVisible()
  await page.goto('./#/rules/move-action')
  await expect(page.locator('.rule-full')).toBeVisible()
})

test('monsters: sort, trait filter and expanding a row', async ({ page }) => {
  await page.goto('./#/monsters')
  await expect(page.locator('.monster')).toHaveCount(40)
  await page.locator('.chips').nth(1).locator('.chip').nth(3).click() // phasing
  const phasing = await page.locator('.monster').count()
  expect(phasing).toBeGreaterThan(0)
  expect(phasing).toBeLessThan(40)
  await page.locator('.monster-row').first().click()
  await expect(page.locator('.monster-detail')).toBeVisible()
})

test('investigator detail shows stats and ability', async ({ page }) => {
  await page.goto('./#/investigators')
  await expect(page.locator('.inv-row')).toHaveCount(40)
  await page.locator('.inv-row', { hasText: 'Ashcan' }).click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('"Ashcan" Pete')
  await expect(page.locator('.skills > div')).toHaveCount(6)
})

test('game icons replace the text markers', async ({ page }, info) => {
  await page.goto('./#/investigators')
  await expect(page.locator('.inv-row').first().locator('.inv-stats .game-icon')).toHaveCount(6)
  await page.goto('./#/rules/dice')
  await expect(page.locator('.game-icon.gi-success').first()).toBeVisible()
  await expect(page.locator('.game-icon.gi-investigation').first()).toBeVisible()
  await expect(page.locator('main, body').first()).not.toContainText('{')
  // Searching still finds the words next to an icon
  await page.goto(isEs(info.project.use.locale) ? './#/search?q=convertir%20investigaciones%20exitos' : './#/search?q=convert%20investigations%20successes')
  await expect(page.locator('.search-hit').first()).toBeVisible()
})

test('scenarios list follows the collection and opens a detail page', async ({ page }) => {
  await page.goto('./#/scenarios')
  await expect(page.locator('.scen-row')).toHaveCount(23)
  await page.getByRole('searchbox').fill('10:50')
  const row = page.locator('.scen-row')
  await expect(row).toHaveCount(1)
  await row.click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(/10:50/)
  await expect(page.locator('.scen-blurb p').first()).not.toBeEmpty()

  // Disable Horrific Journeys: its three scenarios disappear
  await page.goto('./#/settings')
  await page.locator('.toggle').filter({ has: page.locator('.exp-hj') }).locator('input').uncheck()
  await page.goto('./#/scenarios')
  await expect(page.locator('.scen-row')).toHaveCount(20)
})

test('scenarios can be marked as played and filtered, and it persists', async ({ page }) => {
  await page.goto('./#/scenarios')
  const items = page.locator('.scen-item')
  await expect(items).toHaveCount(23)
  await items.nth(0).locator('.played-toggle').click()
  await items.nth(1).locator('.played-toggle').click()
  await expect(page.locator('.scen-item.is-played')).toHaveCount(2)

  const filters = page.locator('.chips').nth(1).locator('.chip')
  await filters.nth(1).click() // not played
  await expect(items).toHaveCount(21)
  await filters.nth(2).click() // played
  await expect(items).toHaveCount(2)

  await page.reload()
  await expect(page.locator('.scen-item.is-played')).toHaveCount(2)
  // Unmark from the detail page
  await page.locator('.scen-item.is-played .scen-row').first().click()
  await page.locator('.played-check input').uncheck()
  await page.goto('./#/scenarios')
  await expect(page.locator('.scen-item.is-played')).toHaveCount(1)
})

test('dice odds react to steppers', async ({ page }) => {
  await page.goto('./#/dice')
  const first = page.locator('.odds-p').first()
  const before = await first.textContent()
  await page.locator('.stepper').nth(1).getByRole('button', { name: '+' }).click()
  await expect(first).not.toHaveText(before!)
})

test('dice odds stay valid with many dice and clues, never 100 %', async ({ page }) => {
  await page.goto('./#/dice')
  const [dice, clues] = [page.locator('.stepper').nth(0), page.locator('.stepper').nth(1)]
  for (let i = 0; i < 6; i++) await dice.getByRole('button', { name: '+' }).click() // 10 dice
  for (let i = 0; i < 4; i++) await clues.getByRole('button', { name: '+' }).click() // 4 clues
  await expect(page.locator('.odds li')).toHaveCount(10)
  const texts = await page.locator('.odds-p').allTextContents()
  expect(texts.join(' ')).not.toContain('NaN')
  expect(texts[0]).toMatch(/^99[.,]99 %$/)
  expect(texts.every((t) => !/^100 %$/.test(t) && !/^0 %$/.test(t))).toBe(true)
})

test('language toggle and collection persist after reload', async ({ page }) => {
  await page.goto('./#/settings')
  await page.getByRole('button', { name: 'English' }).click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Settings')
  await page.locator('.toggle', { hasText: 'Recurring Nightmares' }).locator('input').uncheck()
  await page.reload()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Settings')
  await expect(page.locator('.toggle', { hasText: 'Recurring Nightmares' }).locator('input')).not.toBeChecked()
  await page.goto('./#/monsters')
  await expect(page.getByText('Shoggoth')).toHaveCount(0)
})

test('expansion rules follow the collection (including rules shared by several products)', async ({ page }) => {
  await page.goto('./#/rules')
  await page.getByRole('searchbox').fill('rift')
  await expect(page.locator('.rule-title', { hasText: /^(Rift|Brecha Dimensional)/ })).toHaveCount(1)

  // Disable Horrific Journeys: Rift disappears, Moving Tiles stays (also in BtT and SoT)
  await page.goto('./#/settings')
  await page.locator('.toggle').filter({ has: page.locator('.exp-hj') }).locator('input').uncheck()
  await page.goto('./#/rules')
  await page.getByRole('searchbox').fill('rift')
  await expect(page.locator('.rule-title', { hasText: /^(Rift|Brecha Dimensional)/ })).toHaveCount(0)
  await page.getByRole('searchbox').fill('moving tiles')
  const movingTiles = page.locator('.rule-title', { hasText: /^(Moving Tiles|Desplazamiento de Módulos)/ })
  await expect(movingTiles).toHaveCount(1)

  // Disable the other two: Moving Tiles is gone too
  await page.goto('./#/settings')
  for (const exp of ['.exp-btt', '.exp-sot']) {
    await page.locator('.toggle').filter({ has: page.locator(exp) }).locator('input').uncheck()
  }
  await page.goto('./#/rules')
  await page.getByRole('searchbox').fill('moving tiles')
  await expect(movingTiles).toHaveCount(0)
})

test('turn guide: a toggle switches between the two phases, with links to the rules', async ({ page }) => {
  await page.goto('./')
  await page.locator('.tile[href="#/turn"]').click()
  const tabs = page.getByRole('tab')
  await expect(tabs).toHaveText([/Investigador|Investigator/, /Mitos|Mythos/])
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('.turn-step')).toHaveCount(5)
  await expect(page.locator('.turn-step', { hasText: /Paso de horror|Horror step/ })).toHaveCount(0)
  await tabs.nth(1).click()
  await expect(page.locator('.turn-step', { hasText: /Paso de horror|Horror step/ })).toHaveCount(1)
  await tabs.nth(0).click()
  await page.locator('.turn-step', { hasText: /Evasión|evade check/ }).locator('.chip').first().click()
  await expect(page).toHaveURL(/#\/rules\/evade-check/)
})

test('global search finds rules, monsters and investigators and opens them', async ({ page }) => {
  await page.goto('./')
  await page.locator('.topbar a[href="#/search"]').click()
  const box = page.getByRole('searchbox')
  await expect(box).toBeFocused()
  await box.fill('horror')
  await expect(page.locator('.search-group')).not.toHaveCount(0)
  await expect(page.locator('.search-hit', { hasText: /Tirada de Horror|Horror Check/ })).toHaveCount(1)

  // A monster result opens its row on the monsters page
  await box.fill('shoggoth')
  await page.locator('.search-hit').first().click()
  await expect(page).toHaveURL(/#\/monsters\?open=/)
  await expect(page.locator('.monster.open .monster-detail')).toBeVisible()

  // Back keeps the query
  await page.goBack()
  await expect(page.getByRole('searchbox')).toHaveValue('shoggoth')

  await page.getByRole('searchbox').fill('ashcan')
  await page.locator('.search-hit').first().click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('"Ashcan" Pete')
})

test('cards: filter by kind and attack type, follow the collection, open from the global search', async ({ page }) => {
  await page.goto('./#/cards')
  await expect(page.locator('.card-item')).toHaveCount(165)
  const kinds = page.locator('.chips').nth(0).locator('.chip')
  await kinds.nth(4).click() // conditions
  await expect(page.locator('.card-item')).toHaveCount(12)
  // A condition opens its text, flags it as unofficial, and links to its own rule
  await page.locator('.card-row', { hasText: /Loco|Insane/ }).click()
  await expect(page.locator('.card-detail .bullets li')).toHaveCount(2)
  await expect(page.locator('.card-detail .note')).toBeVisible()
  await page.locator('.card-detail .chip').click()
  await expect(page).toHaveURL(/#\/rules\/insane/)
  // Mesmerized: text from a photo of the card, back missing
  await page.goBack()
  await expect(page).toHaveURL(/#\/cards/)
  // Back may or may not keep the kind filter (it depends on timing), so reset it before going on
  await page.locator('.chips').nth(0).locator('.chip').first().click()
  await expect(page.locator('.card-item')).toHaveCount(165)
  await page.locator('.card-row', { hasText: /Hipnotizado|Mesmerized/ }).click()
  await expect(page.locator('.card-detail .bullets li')).toHaveCount(1)
  await expect(page.locator('.card-detail .hint')).toBeVisible()

  await page.goto('./#/cards')
  await page.locator('.chips').nth(1).locator('.chip').nth(3).click() // firearms
  await expect(page.locator('.card-item')).toHaveCount(10)

  // Disable Path of the Serpent: its 22 cards (2 of them conditions) disappear
  await page.goto('./#/settings')
  await page.locator('.toggle').filter({ has: page.locator('.exp-pots') }).locator('input').uncheck()
  await page.goto('./#/cards')
  await expect(page.locator('.card-item')).toHaveCount(143)

  // The English name finds the card in Spanish mode too, and the global search opens it here
  await page.goto('./#/search')
  await page.getByRole('searchbox').fill('tommy gun')
  await page.locator('.search-hit').first().click()
  await expect(page).toHaveURL(/#\/cards\?q=/)
  await expect(page.locator('.card-item')).toHaveCount(1)
})
