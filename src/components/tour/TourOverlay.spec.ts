import {Page, devices, expect, test} from '@playwright/test'

// Walks through the whole home tour and checks that every step card fits
// in the viewport, so that its buttons stay reachable.
async function walkHomeTour(page: Page) {
  const viewport = page.viewportSize()!
  await page.goto('/')
  const card = page.getByRole('dialog', {name: 'Tour step'})
  await card.getByRole('button', {name: "Let's take a tour"}).click()

  for (let i = 0; i < 30; i++) {
    const next = card.getByRole('button', {name: /^(Next|Finish)$/})
    await expect(next).toBeVisible()
    // Wait for the card to settle after the target has been scrolled into
    // view and the popper has been positioned.
    await expect(async () => {
      const box = (await card.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.y).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width)
      expect(box.y + box.height).toBeLessThanOrEqual(viewport.height)
    }).toPass({timeout: 5000})
    const isLast = (await next.textContent())?.includes('Finish')
    await next.click()
    if (isLast) break
  }
  await expect(card).toBeHidden()
}

test.describe(() => {
  test.use({storageState: {cookies: [], origins: []}})

  test('home tour cards stay on screen on desktop', async ({page}) => {
    await walkHomeTour(page)
  })

  test.describe(() => {
    test.use({viewport: devices['iPhone SE'].viewport})
    test('home tour cards stay on screen on a small phone', async ({page}) => {
      await walkHomeTour(page)
    })
  })

  test.describe(() => {
    test.use({viewport: devices['iPhone SE landscape'].viewport})
    test('home tour cards stay on screen on a landscape phone', async ({
      page,
    }) => {
      await walkHomeTour(page)
    })
  })
})
