import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { go, open, slider, story, year } from './helpers'

// Each test here is for a bug found in review or by hand, and checked in a real browser.

test('a map background that did not load says so, and can be tried again', async ({ page }) => {
  let broken = true
  await page.route('**/data/base/*', (r) => (broken ? r.abort() : r.continue()))
  await page.goto('/')
  await expect(page.locator('.status')).toContainText('did not load', { timeout: 20_000 })
  broken = false
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.locator('.status')).toHaveCount(0)
})

test('animal records that did not load say so, and can be tried again', async ({ page }) => {
  let broken = true
  await page.route('**/data/animals.json', (r) => (broken ? r.abort() : r.continue()))
  await page.goto('/')
  await expect(page.locator('.status')).toContainText('Animal records did not load', { timeout: 20_000 })
  broken = false
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.locator('.status')).toHaveCount(0)
  await story(page).getByRole('button', { name: 'Pusa hispida' }).click()
  await expect(story(page)).toContainText('3,833 records')
})

test('Escape closes a panel wherever the focus is', async ({ page }) => {
  await open(page)
  const blur = () => page.evaluate(() => (document.activeElement as HTMLElement).blur())
  await page.getByRole('button', { name: /^Species/ }).click()
  await blur() // Safari does not focus a button when it is clicked
  await page.keyboard.press('Escape')
  await expect(page.getByRole('group', { name: 'Filter by species' })).toBeHidden()
  await page.getByRole('button', { name: /^Choose a place/ }).click()
  await page.waitForTimeout(400)
  await blur()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Choose a place' })).not.toBeVisible()
})

test('browser shortcuts with arrow keys do not move the year', async ({ page }) => {
  await open(page)
  await slider(page).press('Alt+ArrowLeft')
  await page.waitForTimeout(500)
  expect(await year(page)).toBe(2026)
})

test('a second finger on the ruler does not make the year jump', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })
  await open(page)
  const cdp = await page.context().newCDPSession(page)
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', ...xs: number[]) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: xs.map((x, id) => ({ x, y: 770, id })) })
  await touch('touchStart', 100)
  for (let x = 116; x <= 228; x += 16) await touch('touchMove', x)
  await touch('touchStart', 228, 330)
  await touch('touchEnd', 228)
  await touch('touchEnd')
  await expect.poll(() => year(page)).toBe(2024)
  await page.waitForTimeout(700)
  expect(await year(page)).toBe(2024)
  await page.close()
})

test('changing place in the middle of Play or a flight is safe', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'Play the years' }).click()
  await page.waitForTimeout(700)
  for (const place of [/^Glacier/, /^Arctic/, /^Hudson/, /^Glacier/, /^Beaufort/]) {
    await page.getByRole('button', { name: /^Choose a place/ }).click()
    await page.getByRole('dialog', { name: 'Choose a place' }).getByRole('button', { name: place }).click()
    await page.waitForTimeout(150)
  }
  await go(page, 'Beaufort Sea')
  await expect(slider(page)).toHaveAttribute('aria-valuemin', '1988')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Seals here, ice far away')
})

test('turning the phone keeps the place and the year', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await open(page)
  await slider(page).press('PageDown')
  await page.setViewportSize({ width: 812, height: 375 })
  await expect.poll(() => year(page)).toBe(2016)
  const size = await page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>('canvas.map')!
    return [c.width / c.clientWidth, c.clientWidth]
  })
  expect(size[1]).toBe(812)
  expect(size[0]).toBeGreaterThanOrEqual(1)
})

test('on a phone, no story text runs out of its card and the loading note does not cover it', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.route('**/data/ice/*', async (r) => {
    await new Promise((ok) => setTimeout(ok, 150))
    await r.continue()
  })
  await page.goto('/')
  const box = async (s: string) => (await page.locator(s).boundingBox())!
  const [note, card, left] = [await box('.status'), await box('.story'), await box('.card')]
  expect(note.y).toBeGreaterThan(card.y + card.height)
  expect(note.y).toBeGreaterThanOrEqual(left.y + left.height)
  for (const name of ['Ursus maritimus', 'Pusa hispida', 'Erignathus barbatus']) {
    await story(page).getByRole('button', { name }).click()
    for (let i = 0; i < 5; i++) {
      const out = await page.evaluate(() => {
        const card = document.querySelector('.story')!.getBoundingClientRect()
        return [...document.querySelectorAll('.story .facts b, .story p, .story .bars span')]
          .filter((e) => {
            const range = document.createRange()
            range.selectNodeContents(e)
            return range.getBoundingClientRect().right > card.right - 8
          })
          .map((e) => e.textContent)
      })
      expect(out).toEqual([])
      await story(page).getByRole('button', { name: 'Next story' }).click()
    }
  }
})

test('on a phone, every button is big enough to tap', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await open(page)
  const { violations } = await new AxeBuilder({ page }).options({ rules: { 'target-size': { enabled: true } } }).analyze()
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([])
})
