import { expect, type Page } from '@playwright/test'

/** Opens the page and fails the test on any page error. */
export async function open(page: Page) {
  page.on('pageerror', (e) => expect(e, 'page error').toBeUndefined())
  await page.goto('/')
  await loaded(page)
}
/** Waits until every picture of the place on screen is here. */
export const loaded = async (page: Page) => {
  await expect(page.getByRole('img', { name: /^Map:/ })).toBeVisible()
  await expect(page.locator('canvas.map')).toHaveAttribute('aria-busy', 'false', { timeout: 30_000 })
  await expect(page.locator('.status')).toHaveCount(0)
}
export const slider = (page: Page) => page.getByRole('slider', { name: 'Year' })
export const year = (page: Page) => slider(page).getAttribute('aria-valuenow').then(Number)
export const story = (page: Page) => page.getByRole('complementary')
export async function go(page: Page, name: string) {
  await page.getByRole('button', { name: /^Choose a place/ }).click()
  await page.getByRole('dialog', { name: 'Choose a place' }).getByRole('button', { name }).click()
  await loaded(page)
  await page.waitForTimeout(1800) // the flight
}
/** A small copy of the map, to tell whether it changed. */
export const picture = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number[]>((done) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            const c = Object.assign(document.createElement('canvas'), { width: 64, height: 40 })
            const g = c.getContext('2d')!
            g.drawImage(document.querySelector<HTMLCanvasElement>('canvas.map')!, 0, 0, 64, 40)
            done([...g.getImageData(0, 0, 64, 40).data])
          }),
        ),
      ),
  )
/** Average difference per colour channel, 0 to 255. */
export const difference = (a: number[], b: number[]) => a.reduce((t, v, i) => t + Math.abs(v - b[i]), 0) / a.length
/** Share of the map that is clearly red (lost ice). */
export const redShare = (px: number[]) => {
  let red = 0
  for (let i = 0; i < px.length; i += 4) if (px[i] > 110 && px[i] > px[i + 1] * 1.8) red++
  return red / (px.length / 4)
}
