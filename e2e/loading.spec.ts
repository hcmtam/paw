import { expect, test, type Page } from '@playwright/test'
import { loaded, open } from './helpers'

const mask = (page: Page) => page.locator('.loading')

/** Holds the matching files back until told to let go. */
async function hold(page: Page, files: string) {
  let go = () => {}
  const wait = new Promise<void>((done) => (go = done))
  await page.route(files, async (r) => {
    await wait
    await r.continue()
  })
  return () => go()
}

test('twelve paws walk anticlockwise until the first map is ready', async ({ page }) => {
  const letGo = await hold(page, '**/data/ice/*')
  await page.goto('/')
  await expect(mask(page)).toHaveCSS('opacity', '1')
  await expect(mask(page)).toContainText('Loading')
  await expect(page.locator('.paws svg')).toHaveCount(12)
  // the angle of the newest print, twice: it falls when the walk is anticlockwise
  const newest = () =>
    page.evaluate(() => {
      const prints = [...document.querySelectorAll('.paws g')]
      const seen = prints.map((g) => Number(getComputedStyle(g).opacity))
      return seen.indexOf(Math.max(...seen))
    })
  const from = await newest()
  await page.waitForTimeout(700)
  const steps = ((await newest()) - from + 12) % 12
  expect(steps).toBeGreaterThan(0)
  expect(steps).toBeLessThan(6)
  const [a, b] = await page.locator('.paws svg').evaluateAll((all) => all.slice(0, 2).map((p) => p.getBoundingClientRect().x))
  expect(b).toBeLessThan(a) // the first is at the top, the next is to its left
  letGo()
  await expect(mask(page)).toHaveCSS('opacity', '0')
  await loaded(page)
})

test('the app can be used while the other maps still load', async ({ page }) => {
  await page.route('**/data/ice/*', (r) => (r.request().url().includes('-2026') ? r.continue() : new Promise(() => {})))
  await page.goto('/')
  await expect(mask(page)).toHaveCSS('opacity', '0')
  await expect(page.locator('.status')).toContainText('Loading ice maps')
  // a year that is not here yet must not bring the loading page back over the ruler
  await page.getByRole('slider', { name: 'Year' }).press('Home')
  await page.waitForTimeout(900)
  await expect(mask(page)).not.toHaveClass(/on/)
  await page.getByRole('button', { name: 'About the data' }).click()
  await expect(page.getByRole('dialog', { name: /About/ })).toBeVisible()
})

test('it shows again for a new place, and not for one that is already here', async ({ page }) => {
  await open(page)
  const letGo = await hold(page, '**/data/glacier/*')
  const choose = async (name: string) => {
    await page.getByRole('button', { name: /^Choose a place/ }).click()
    await page.getByRole('dialog', { name: 'Choose a place' }).getByRole('button', { name }).click()
  }
  await choose('Glacier')
  await expect(mask(page)).toHaveCSS('opacity', '1')
  letGo()
  await expect(mask(page)).toHaveCSS('opacity', '0')
  await choose('Beaufort Sea')
  await expect(mask(page)).not.toHaveClass(/on/)
})

test('it goes away when nothing loads, so the message can be read', async ({ page }) => {
  await page.route(/data\/(ice|base)\//, (r) => r.abort())
  await page.goto('/')
  await expect(mask(page)).toHaveCSS('opacity', '0', { timeout: 20_000 })
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible({ timeout: 40_000 })
})

test('the paws stand still when motion is off', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/data/ice/*', () => new Promise(() => {}))
  await page.goto('/')
  await expect(mask(page)).toHaveCSS('opacity', '1')
  expect(await page.evaluate(() => document.querySelectorAll('.paws g')[3].getAnimations().length)).toBe(0)
})
