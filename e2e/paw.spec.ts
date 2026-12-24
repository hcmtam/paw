import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { difference, go, loaded, open, picture, redShare, slider, story, year } from './helpers'

test.describe('ruler', () => {
  test('keys move the year, the numbers and the map', async ({ page }) => {
    await open(page)
    await expect(page.getByText('51% less ice')).toBeVisible()
    const now = await picture(page)
    expect(redShare(now)).toBeGreaterThan(0.08)
    await slider(page).press('Home')
    await expect(slider(page)).toHaveAttribute('aria-valuenow', '1988')
    await expect(page.getByText('The 1980s', { exact: true })).toBeVisible()
    await expect(story(page)).toContainText('70 km')
    await page.waitForTimeout(1000)
    expect(redShare(await picture(page))).toBeLessThan(0.02)
    for (let i = 0; i < 3; i++) await slider(page).press('ArrowRight')
    await expect(slider(page)).toHaveAttribute('aria-valuenow', '1991')
    await slider(page).press('PageUp')
    await expect(slider(page)).toHaveAttribute('aria-valuenow', '2001')
    await slider(page).press('End')
    await expect(slider(page)).toHaveAttribute('aria-valuenow', '2026')
    await slider(page).press('ArrowRight')
    await expect(slider(page)).toHaveAttribute('aria-valuenow', '2026')
  })
  test('drag, click and wheel all settle on a whole year', async ({ page }) => {
    await open(page)
    const y = 740
    await page.mouse.move(640, y)
    await page.mouse.down()
    await page.mouse.move(980, y, { steps: 8 })
    await page.mouse.up()
    await expect.poll(() => year(page)).toBe(2021)
    await page.waitForTimeout(700)
    await page.mouse.click(640 - 64 * 3, y)
    await expect.poll(() => year(page)).toBe(2018)
    await page.waitForTimeout(700)
    await page.mouse.move(640, y)
    await page.mouse.wheel(0, -640)
    await expect.poll(() => year(page)).toBe(2013)
    await page.waitForTimeout(900)
    const off = await page.evaluate(() => {
      const t = document.querySelector('.tick.cur')!.getBoundingClientRect()
      return t.left + t.width / 2 - innerWidth / 2
    })
    expect(Math.abs(off)).toBeLessThan(1)
  })
  test('Play runs from the 1980s to now, and can be stopped', async ({ page }) => {
    await open(page)
    const play = page.getByRole('button', { name: 'Play the years' })
    await play.click()
    await expect(play).toHaveAttribute('aria-pressed', 'true')
    await expect.poll(() => year(page)).toBeLessThan(1996)
    await play.click()
    await expect(play).toHaveAttribute('aria-pressed', 'false')
    const stopped = await year(page)
    await page.waitForTimeout(600)
    expect(await year(page)).toBe(stopped)
    await play.click()
    await expect(play).toHaveAttribute('aria-pressed', 'false', { timeout: 15_000 })
    expect(await year(page)).toBe(2026)
  })
  test('opening a panel stops Play on a whole year', async ({ page }) => {
    await open(page)
    await page.getByRole('button', { name: 'Play the years' }).click()
    await page.waitForTimeout(1500)
    await page.getByRole('button', { name: 'About the data' }).click()
    const at = await year(page)
    await page.waitForTimeout(800)
    expect(Math.abs((await year(page)) - at)).toBeLessThanOrEqual(1)
    await expect(page.getByRole('button', { name: 'Play the years', includeHidden: true })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })
})

test.describe('places', () => {
  const PLACES = [
    ['Arctic', 'Less ice, less time to hunt'],
    ['Hudson Bay', 'A longer wait without food'],
    ['East Greenland', 'A few bears hunt from glacier ice'],
    ['Glacier', 'Ice filled this valley'],
  ]
  for (const [name, title] of PLACES)
    test(`${name} opens with its own map and card, and the way back works`, async ({ page }) => {
      await open(page)
      const home = await picture(page)
      const button = page.getByRole('button', { name: /^Choose a place/ })
      const sheet = page.getByRole('dialog', { name: 'Choose a place' })
      await button.click()
      await sheet.getByRole('button', { name: new RegExp(name.replace('East ', '(East )?')) }).click()
      await expect(sheet).not.toBeVisible()
      await expect(button).toBeFocused()
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
      await expect(slider(page)).toHaveAttribute('aria-valuenow', '2026')
      await loaded(page)
      await page.waitForTimeout(1800)
      expect(difference(home, await picture(page))).toBeGreaterThan(5)
      await go(page, 'Beaufort Sea')
      expect(difference(home, await picture(page))).toBeLessThan(1)
    })
  test('the list works from the keyboard', async ({ page }) => {
    await open(page)
    const button = page.getByRole('button', { name: /^Choose a place/ })
    await button.press('Enter')
    const sheet = page.getByRole('dialog', { name: 'Choose a place' })
    await expect(sheet.getByRole('button', { pressed: true })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(sheet.getByRole('button', { name: /^Hudson/ })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(sheet).not.toBeVisible()
    await expect(button).toBeFocused()
    await button.press('Enter')
    await expect(sheet.getByRole('button', { pressed: true })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('A longer wait without food')
  })
  test('the glacier skips years with no picture, and changes with the year', async ({ page }) => {
    await open(page)
    await go(page, 'Glacier')
    await expect(page.getByText('26 km shorter')).toBeVisible()
    await expect(story(page)).toHaveCount(0)
    await expect(page.locator('.tick.no').first()).toBeAttached()
    const now = await picture(page)
    await slider(page).press('Home')
    await expect(slider(page)).toHaveAttribute('aria-valuenow', '1984')
    await page.waitForTimeout(1000)
    expect(difference(now, await picture(page))).toBeGreaterThan(3)
    const seen = new Set<string>()
    for (let i = 0; i < 6; i++) {
      await slider(page).press('ArrowRight')
      seen.add((await slider(page).getAttribute('aria-valuenow'))!)
    }
    const faint = await page.locator('.tick.no').allTextContents()
    await page.waitForTimeout(700)
    expect(faint).not.toContain(await slider(page).getAttribute('aria-valuenow'))
  })
  test('leaving a glacier year that other places do not have works', async ({ page }) => {
    await open(page)
    await go(page, 'Glacier')
    await slider(page).press('Home')
    await go(page, 'Arctic')
    await expect(slider(page)).toHaveAttribute('aria-valuenow', '1988')
    await expect(page.getByText('The 1980s', { exact: true })).toBeVisible()
  })
})

test.describe('species', () => {
  test('switches change the map, legend and story, and one always stays on', async ({ page }) => {
    await open(page)
    const button = page.getByRole('button', { name: /^Species/ })
    await button.click()
    const box = page.getByRole('group', { name: 'Filter by species' })
    const flip = (name: RegExp) => box.getByRole('switch', { name }).click()
    await expect(box.getByRole('switch', { name: /Pusa/ })).toHaveAccessibleName(/3,833 records/)
    const all = await picture(page)
    await flip(/Pusa/)
    await expect(page.getByText('Ringed seals seen')).toHaveCount(0)
    await flip(/Erignathus/)
    await expect(page.getByText('Outline only: no ice there')).toHaveCount(0)
    expect(difference(all, await picture(page))).toBeGreaterThan(0.1)
    await flip(/Ursus/)
    await expect(box.getByRole('switch', { name: /Ursus/ })).toBeChecked()
    await expect(page.getByText('Must select at least one species')).toBeVisible()
    await flip(/Erignathus/)
    await expect(page.getByText('Must select at least one species')).toHaveCount(0)
    await expect(story(page).getByRole('button', { name: 'Erignathus barbatus' })).toHaveAttribute('aria-pressed', 'true')
    await flip(/Ursus/)
    await expect(page.getByText('Polar bears seen')).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(box).toBeHidden()
    await expect(button).toBeFocused()
    await button.click()
    await page.mouse.click(700, 250)
    await expect(box).toBeHidden()
  })
  test('stories turn both ways and link to their sources', async ({ page }) => {
    await open(page)
    const next = story(page).getByRole('button', { name: 'Next story' })
    await next.click()
    await expect(story(page)).toContainText('69% of bears')
    await expect(story(page).getByRole('link', { name: /^Read the source/ })).toHaveAttribute('href', /cbc\.ca/)
    await story(page).getByRole('button', { name: 'Previous story' }).click()
    await story(page).getByRole('button', { name: 'Previous story' }).click()
    await expect(story(page)).toContainText('5 of 5')
    await story(page).getByRole('button', { name: 'Pusa hispida' }).click()
    await expect(story(page)).toContainText('1 of 4')
  })
})

test.describe('map', () => {
  test('drag and wheel move it, and choosing the same place brings it back', async ({ page }) => {
    await open(page)
    const home = await picture(page)
    await page.mouse.move(700, 250)
    await page.mouse.down()
    await page.mouse.move(520, 330, { steps: 6 })
    await page.mouse.up()
    expect(difference(home, await picture(page))).toBeGreaterThan(5)
    await page.mouse.wheel(0, -600)
    await page.waitForTimeout(200)
    await go(page, 'Beaufort Sea')
    expect(difference(home, await picture(page))).toBeLessThan(1)
  })
  test('a bear dot tells its year', async ({ page }) => {
    await open(page)
    const tip = page.locator('.tip')
    outer: for (let y = 200; y < 560; y += 6)
      for (let x = 420; x < 900; x += 6) {
        const hit = await page.evaluate(
          ([x, y]) => {
            const c = document.querySelector<HTMLCanvasElement>('canvas.map')!
            const k = c.width / innerWidth
            const d = c.getContext('2d')!.getImageData(x * k, y * k, 1, 1).data
            return d[0] > 240 && d[1] > 180 && d[2] < 120 && document.elementFromPoint(x, y) === c
          },
          [x, y],
        )
        if (!hit) continue
        await page.mouse.move(x, y)
        break outer
      }
    await expect(tip).toHaveText(/^Polar bear, 20(1[7-9]|2[0-6])$/)
  })
  test('says so when pictures do not load, and can try again', async ({ page }) => {
    let broken = true
    await page.route('**/data/ice/*', (r) => (broken && /9-(199\d)/.test(r.request().url()) ? r.abort() : r.continue()))
    await page.goto('/')
    await expect(page.getByRole('status').filter({ hasText: '10 ice maps did not load' })).toBeVisible({ timeout: 30_000 })
    broken = false
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page.locator('.status')).toHaveCount(0)
  })
})

test.describe('about', () => {
  test('opens, and closes by button, Escape and backdrop', async ({ page }) => {
    await open(page)
    const button = page.getByRole('button', { name: 'About the data' })
    const box = page.getByRole('dialog', { name: 'About the data' })
    const ways = [
      () => box.getByRole('button', { name: 'Close' }).click(),
      () => page.keyboard.press('Escape'),
      () => page.mouse.click(8, 400),
    ]
    for (const close of ways) {
      await button.click()
      await expect(box).toContainText('mostly flat since 2007')
      await close()
      await expect(box).toBeHidden()
    }
  })
})

for (const [name, size] of [
  ['a phone', { width: 375, height: 812 }],
  ['a phone on its side', { width: 812, height: 375 }],
  ['a small laptop', { width: 1024, height: 640 }],
  ['a desktop', { width: 1280, height: 800 }],
] as const)
  test(`fits ${name}, in every place`, async ({ page }) => {
    await page.setViewportSize(size)
    await open(page)
    for (const place of ['Beaufort Sea', 'Arctic', 'Glacier']) {
      await go(page, place)
      const wrong = await page.evaluate(() => {
        const box = (s: string) => document.querySelector(s)?.getBoundingClientRect()
        const [card, right, ruler, side] = ['.card', '.right', '.ruler', '.side'].map(box)
        const out: string[] = []
        const hits = (a?: DOMRect, b?: DOMRect) =>
          a &&
          b &&
          a.width &&
          b.width &&
          a.height &&
          b.height &&
          a.left < b.right &&
          b.left < a.right &&
          a.top < b.bottom - 1 &&
          b.top < a.bottom - 1
        if (document.documentElement.scrollWidth > innerWidth) out.push('scrolls sideways')
        if (hits(card, ruler)) out.push('card on ruler')
        if (hits(right, ruler)) out.push('story on ruler')
        if (hits(card, right)) out.push('card on story')
        if (hits(side, card)) out.push('species on card')
        if (card!.left < 0 || card!.right > innerWidth) out.push('card off screen')
        if (right?.height && right.top < 64) out.push('story on toolbar')
        if (card!.top < 64 || card!.height < 100) out.push('card too small')
        return out
      })
      expect(wrong, place).toEqual([])
    }
  })

test('touch: one finger drags the ruler on a phone', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })
  await open(page)
  const cdp = await page.context().newCDPSession(page)
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x?: number) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x === undefined ? [] : [{ x, y: 770 }] })
  await touch('touchStart', 100)
  for (let x = 120; x <= 292; x += 16) await touch('touchMove', x)
  await touch('touchEnd')
  await expect.poll(() => year(page)).toBe(2023)
  await page.close()
})

test('less motion: the year and the map jump instead of gliding', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  await slider(page).press('Home')
  expect(await year(page)).toBe(1988)
  await page.getByRole('button', { name: /^Choose a place/ }).click()
  await page.getByRole('button', { name: /^Arctic/ }).click()
  await loaded(page)
  const a = await picture(page)
  await page.waitForTimeout(300)
  expect(difference(a, await picture(page))).toBeLessThan(0.01)
})

for (const where of ['Beaufort Sea', 'Glacier'])
  test(`no accessibility problems: ${where}`, async ({ page }) => {
    await open(page)
    if (where === 'Glacier') await go(page, where)
    else await page.getByRole('button', { name: /^Species/ }).click()
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([])
  })
