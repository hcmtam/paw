import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { go, loaded, open, slider, story, year } from './helpers'

for (const [name, viewport] of [
  ['desktop', { width: 1280, height: 800 }],
  ['a phone', { width: 390, height: 844 }],
] as const) {
  test(`each switch hides one part and brings it back, on ${name}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await open(page)
    const parts = { 'Story card': story(page), 'Explanation card': page.locator('.card'), 'Year ruler': slider(page) }
    await page.getByRole('button', { name: 'Settings' }).click()
    for (const [label, part] of Object.entries(parts)) {
      const others = Object.values(parts).filter((p) => p !== part)
      const flip = page.getByRole('switch', { name: label })
      await expect(flip).toBeChecked()
      await flip.click()
      await expect(flip).not.toBeChecked()
      await expect(part).toHaveCount(0)
      for (const other of others) await expect(other).toBeVisible()
      await flip.click()
      await expect(part).toBeVisible()
    }
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  })
}

test('the choice stays after a reload, and Play still works with no ruler', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByRole('switch', { name: 'Year ruler' }).click()
  await page.getByRole('switch', { name: 'Story card' }).click()
  await page.reload()
  await loaded(page)
  await expect(slider(page)).toHaveCount(0)
  await expect(story(page)).toHaveCount(0)
  await expect(page.locator('.card')).toBeVisible()
  // the card moves down into the free space
  const box = (await page.locator('.card').boundingBox())!
  expect(800 - box.y - box.height).toBeLessThan(40)
  await page.getByRole('button', { name: 'Play the years' }).click()
  await expect(page.getByRole('img', { name: /^Map: Beaufort Sea, 199\d/ })).toBeVisible({ timeout: 15_000 })
  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByRole('switch', { name: 'Year ruler' }).click()
  await expect(slider(page)).toBeVisible()
  expect(await year(page)).toBeGreaterThan(1988)
})

test('broken saved settings are ignored', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('paw-show', '{oops'))
  await open(page)
  await expect(slider(page)).toBeVisible()
  await expect(story(page)).toBeVisible()
})

test('the panel closes with Escape, a click outside and the gear', async ({ page }) => {
  await open(page)
  const gear = page.getByRole('button', { name: 'Settings' })
  const panel = page.getByRole('group', { name: 'Show on the map' })
  await gear.click()
  await expect(panel).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await expect(gear).toBeFocused()
  await gear.click()
  await page.mouse.click(640, 400)
  await expect(panel).toBeHidden()
  await gear.click()
  await gear.click()
  await expect(panel).toBeHidden()
})

test('the story button opens the story of the animal on the card', async ({ page }) => {
  await open(page)
  const button = page.getByRole('link', { name: 'Read the stories' })
  await expect(button).toHaveAttribute('href', '/polar-bear/')
  await story(page).getByRole('button', { name: 'Pusa hispida' }).click()
  await button.click()
  await expect(page).toHaveURL(/ringed-seal/)
  await page.getByRole('link', { name: 'Back to map' }).click()
  await loaded(page)
})

test('the header fits on narrow phones, at every place', async ({ page }) => {
  await open(page)
  for (const place of ['Arctic', 'Hudson Bay', 'Beaufort Sea']) {
    await page.setViewportSize({ width: 390, height: 740 })
    await go(page, place)
    for (const width of [390, 360, 320]) {
      await page.setViewportSize({ width, height: 740 })
      const boxes = await page
        .locator('.brand img, .centerbar > *, .settings > button')
        .evaluateAll((all) => all.map((e) => e.getBoundingClientRect()).map((r) => [r.left, r.right]))
      expect(boxes).toHaveLength(6)
      boxes.forEach(([, right], i) => expect(right).toBeLessThanOrEqual(i < 5 ? boxes[i + 1][0] + 0.5 : width))
    }
  }
})
