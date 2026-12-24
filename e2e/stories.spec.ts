import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { open } from './helpers'

const STORIES = [
  { slug: 'polar-bear', name: 'Polar bear', steps: 9 },
  { slug: 'ringed-seal', name: 'Ringed seal', steps: 9 },
  { slug: 'bearded-seal', name: 'Bearded seal', steps: 8 },
]
async function read(page: Page, slug: string) {
  page.on('pageerror', (e) => expect(e, 'page error').toBeUndefined())
  await page.goto(`/${slug}/`)
  await expect(page.locator('[data-ready]')).toBeVisible()
}
/** The step is only told to screen readers. */
const at = (page: Page, n: number, of: number) =>
  expect(page.getByText(`${n} of ${of}`, { exact: true })).toHaveCSS('width', '1px')
const gear = (page: Page) => page.getByRole('navigation', { name: 'Choose a species' })
const toStep = (page: Page, i: number) => page.evaluate((i) => scrollTo(0, i * innerHeight), i)
/** How visible each step's words are. */
const visible = (page: Page) =>
  page.locator('[data-words]').evaluateAll((all) => all.map((e) => Number(getComputedStyle(e).opacity)))
/** Where every part of the drawing and the words is, and how visible. Pixels differ slightly each time Chrome draws. */
const parts = (page: Page) =>
  page.locator('#world *, [data-words], [data-words] *').evaluateAll((all) =>
    all.map((e) => {
      const { opacity, visibility, strokeDashoffset } = getComputedStyle(e)
      const { x, y, width, height } = e.getBoundingClientRect()
      const name = e.id || e.tagName
      if (visibility === 'hidden') return `${name} hidden`
      const box = [x, y, width, height].map((v) => v.toFixed(1)).join(' ')
      return `${name} ${box} ${Number(opacity).toFixed(2)} ${strokeDashoffset} ${e.children.length ? '' : e.textContent}`
    }),
  )
const only = (i: number, of: number) => Array.from({ length: of }, (_, k) => (k === i ? 1 : 0))

for (const { slug, name, steps } of STORIES)
  test.describe(name, () => {
    test.describe('without waiting', () => {
      test.use({ contextOptions: { reducedMotion: 'reduce' } })
      test('scrolling back puts every part exactly where it was', async ({ page }) => {
        await read(page, slug)
        const seen: string[][] = []
        for (let i = 0; i < steps; i++) {
          await toStep(page, i)
          await at(page, i + 1, steps)
          expect(await visible(page)).toEqual(only(i, steps))
          seen.push(await parts(page))
          if (i) expect(seen[i], `step ${i + 1} looks different`).not.toEqual(seen[i - 1])
        }
        for (let i = steps - 1; i >= 0; i--) {
          await toStep(page, i)
          await at(page, i + 1, steps)
          expect(await parts(page), `back at step ${i + 1}`).toEqual(seen[i])
        }
      })
      test('has no accessibility problems, first and last', async ({ page }) => {
        await read(page, slug)
        for (const i of [0, steps - 1]) {
          await toStep(page, i)
          await at(page, i + 1, steps)
          expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
        }
      })
      for (const [width, height] of [
        [375, 667],
        [390, 844],
        [768, 1024],
        [844, 390],
        [1024, 640],
        [1920, 1080],
      ])
        test(`words fit at ${width} by ${height}`, async ({ page }) => {
          await page.setViewportSize({ width, height })
          await read(page, slug)
          const wrong = await page.evaluate(() => {
            const box = (e: Element) => e.getBoundingClientRect()
            const buttons = box(document.querySelector('button[aria-label=Next]')!)
            const label = box(document.querySelector('nav p')!)
            const bad: string[] = document.documentElement.scrollWidth > innerWidth ? ['scrolls sideways'] : []
            document.querySelectorAll<HTMLElement>('[data-words]').forEach((e, i) => {
              e.style.transform = 'none'
              const w = box(e)
              if (w.bottom > buttons.top || w.top < 50 || w.right > innerWidth) bad.push(`${i + 1} is cut off`)
              if (w.top < label.bottom && w.right > label.left) bad.push(`${i + 1} is under the name`)
            })
            return bad
          })
          expect(wrong).toEqual([])
        })
    })
    test('one screen of the wheel is one animation', async ({ page }) => {
      await read(page, slug)
      await page.mouse.move(500, 500)
      for (let i = 1; i < 4; i++) {
        await page.mouse.wheel(0, 800)
        await at(page, i + 1, steps)
      }
      await expect.poll(() => visible(page), { timeout: 8000 }).toEqual(only(3, steps))
      for (let i = 2; i >= 0; i--) {
        await page.mouse.wheel(0, -800)
        await at(page, i + 1, steps)
      }
      await expect.poll(() => visible(page), { timeout: 8000 }).toEqual(only(0, steps))
    })
  })

test('keys, buttons and links move through the steps', async ({ page }) => {
  await read(page, 'polar-bear')
  await expect(page.getByRole('button', { name: 'Previous' })).toBeDisabled()
  await page.keyboard.press('ArrowDown')
  await at(page, 2, 9)
  await page.waitForTimeout(800)
  await page.keyboard.press('PageDown')
  await page.keyboard.press('PageDown')
  await at(page, 4, 9) // quick presses add up
  await page.waitForTimeout(800)
  await page.getByRole('button', { name: 'Previous' }).click()
  await at(page, 3, 9)
  await page.getByRole('link', { name: 'Ringed seal' }).last().focus()
  await at(page, 9, 9)
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled()
})
test('the distance counts from the 1980s to now, and back', async ({ page }) => {
  await read(page, 'polar-bear')
  const km = page.locator('[data-live=number]')
  await expect(km).toHaveText('70 km')
  await toStep(page, 3)
  await expect(km).toHaveText('380 km', { timeout: 8000 })
  await expect(page.locator('[data-live=years]')).toHaveText('2017 to 2026')
  await toStep(page, 0)
  await expect(km).toHaveText('70 km', { timeout: 8000 })
})
test('a page reopened halfway starts there', async ({ page }) => {
  await read(page, 'ringed-seal')
  await toStep(page, 4)
  await at(page, 5, 9)
  await page.reload()
  await expect(page.locator('[data-ready]')).toBeVisible()
  await at(page, 5, 9)
  await expect.poll(() => visible(page), { timeout: 3000 }).toEqual(only(4, 9))
})

test.describe('gear', () => {
  test('a click turns it to each species, and Back returns', async ({ page }) => {
    await read(page, 'polar-bear')
    for (const [name, slug] of [
      ['Ringed seal', 'ringed-seal'],
      ['Bearded seal', 'bearded-seal'],
      ['Polar bear', 'polar-bear'],
      ['Bearded seal', 'bearded-seal'],
    ]) {
      const before = await gear(page).getByRole('link', { name }).boundingBox()
      expect(before).not.toBeNull()
      await gear(page).getByRole('link', { name }).click()
      await expect(page).toHaveURL(new RegExp(`/${slug}/$`))
      await expect(gear(page).getByRole('link', { name })).toHaveAttribute('aria-current', 'page')
      await expect(page).toHaveTitle(`${name} story | Paw`)
      await at(page, 1, slug === 'bearded-seal' ? 8 : 9)
    }
    await page.goBack()
    await expect(page).toHaveURL(/\/polar-bear\/$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('I am a polar bear. I hunt from sea ice.')
    await expect(page.locator('[data-ready]')).toBeVisible()
  })
  for (const [width, height] of [
    [1280, 800],
    [390, 844],
    [844, 390],
  ])
    test(`the middle goes back to the map at ${width} by ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await read(page, 'ringed-seal')
      const middle = gear(page).getByRole('link', { name: 'Back to map' })
      const b = (await middle.boundingBox())!
      expect(b.width).toBeGreaterThanOrEqual(44)
      expect(b.y).toBeGreaterThanOrEqual(0)
      expect(b.x + b.width).toBeLessThanOrEqual(width)
      for (const animal of await gear(page).getByRole('link').all()) {
        const a = (await animal.boundingBox())!
        if (a.x === b.x) continue
        const apart = Math.hypot(a.x + a.width / 2 - b.x - b.width / 2, a.y + a.height / 2 - b.y - b.height / 2)
        expect(apart).toBeGreaterThan((a.width + b.width) / 2)
      }
      await middle.click()
      await expect(page).toHaveURL(/:\d+\/$/)
      await expect(page.getByRole('img', { name: /^Map:/ })).toBeVisible()
    })
  test('the chosen animal lands where the last one was', async ({ page }) => {
    await read(page, 'polar-bear')
    const spot = () => gear(page).locator('[aria-current]').boundingBox()
    const was = (await spot())!
    await gear(page).getByRole('link', { name: 'Ringed seal' }).click()
    await expect(page).toHaveURL(/\/ringed-seal\/$/)
    await expect(gear(page).locator('[aria-current]')).toHaveAccessibleName('Ringed seal')
    const now = (await spot())!
    expect(Math.hypot(now.x - was.x, now.y - was.y)).toBeLessThan(1)
  })
  test('a long drag chooses, a short one springs back', async ({ page }) => {
    await read(page, 'polar-bear')
    const b = (await gear(page).locator('[aria-current]').boundingBox())!
    const [x, y] = [b.x + b.width / 2, b.y + b.height / 2]
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + 6, y + 6, { steps: 4 })
    await page.mouse.up()
    await page.waitForTimeout(600)
    await expect(page).toHaveURL(/\/polar-bear\/$/)
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + 37, y + 33, { steps: 6 })
    await page.mouse.move(x + 67, y + 46, { steps: 6 })
    await page.mouse.up()
    await expect(page).toHaveURL(/\/ringed-seal\/$/)
  })
  test('arrow keys turn it again and again', async ({ page }) => {
    await read(page, 'polar-bear')
    await gear(page).getByRole('link', { name: 'Polar bear' }).focus()
    for (const slug of ['bearded-seal', 'ringed-seal', 'polar-bear']) {
      await page.keyboard.press('ArrowUp')
      await expect(page).toHaveURL(new RegExp(`/${slug}/$`))
      await expect(gear(page).locator('[aria-current]')).toBeFocused()
    }
  })
})
test('the map leads to a story, and the story back to the map', async ({ page }) => {
  await open(page)
  await page.getByRole('link', { name: 'Read the stories' }).click()
  await expect(page).toHaveURL(/\/polar-bear\/$/)
  await expect(page.locator('[data-ready]')).toBeVisible()
  await toStep(page, 8)
  await at(page, 9, 9)
  await expect.poll(() => visible(page), { timeout: 8000 }).toEqual(only(8, 9))
  await page.getByRole('link', { name: 'See the map' }).click()
  await expect(page.getByRole('img', { name: /^Map:/ })).toBeVisible()
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden')
  expect(await page.evaluate(() => scrollY)).toBe(0)
})
test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('every word can still be read', async ({ page }) => {
    await page.goto('/ringed-seal/')
    for (const h of await page.getByRole('heading').all()) await expect(h).toHaveCSS('opacity', '1')
    expect(
      await page
        .locator('[data-words]')
        .first()
        .evaluate((e) => getComputedStyle(e).position),
    ).toBe('static')
  })
})

test('the gear icons are white, and show their colour only when pointed at', async ({ page }) => {
  await page.goto('/ringed-seal/')
  const gear = page.getByRole('navigation', { name: 'Choose a species' })
  for (const [name, colour] of [
    ['Polar bear', 'rgb(255, 209, 102)'],
    ['Ringed seal', 'rgb(47, 214, 195)'],
    ['Bearded seal', 'rgb(195, 155, 255)'],
  ]) {
    const link = gear.getByRole('link', { name })
    await expect(link.locator('svg')).toHaveCSS('color', 'rgb(255, 255, 255)')
    await link.hover()
    await expect(link.locator('svg')).toHaveCSS('color', colour)
    await expect(link.locator('svg')).toHaveCSS('opacity', '1')
    await page.mouse.move(300, 500)
    await expect(link.locator('svg')).toHaveCSS('color', 'rgb(255, 255, 255)')
  }
})

test('a species icon turns bright as soon as it is chosen', async ({ page }) => {
  await page.goto('/ringed-seal/')
  const bear = page.getByRole('navigation', { name: 'Choose a species' }).getByRole('link', { name: 'Polar bear' })
  await expect(bear.locator('svg')).toHaveCSS('opacity', '0.72')
  await bear.click()
  await page.mouse.move(300, 500)
  await expect(bear.locator('svg')).toHaveCSS('opacity', '1')
  await expect(page).toHaveURL(/polar-bear/)
  await expect(bear.locator('svg')).toHaveCSS('opacity', '1')
})

test('no half icons show at the screen edges', async ({ page }) => {
  for (const size of [
    { width: 1280, height: 800 },
    { width: 390, height: 844 },
    { width: 844, height: 390 },
  ]) {
    await page.setViewportSize(size)
    await page.goto('/ringed-seal/')
    for (const spare of await page.locator('nav > span svg').all()) {
      const b = (await spare.boundingBox())!
      expect(b.x >= size.width - 1 || b.y + b.height <= 1).toBe(true)
    }
    for (const link of await page.locator('nav > a svg').all()) {
      const b = (await link.boundingBox())!
      expect(b.x + b.width <= size.width && b.y >= 0).toBe(true)
    }
  }
})
