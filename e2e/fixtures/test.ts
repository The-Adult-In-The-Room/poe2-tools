import { CDPServer } from '@lightpanda/browser'
import { test as base, chromium } from '@playwright/test'
import { CurrencyPage } from '../pages/CurrencyPage'
import { DpsCalcPage } from '../pages/DpsCalcPage'
import { Navigation } from '../pages/Navigation'
import { SeoPage } from '../pages/SeoPage'

export * from '@playwright/test'

export const test = base.extend<{
  currencyPage: CurrencyPage
  dpsCalcPage: DpsCalcPage
  navigation: Navigation
  seoPage: SeoPage
}>({
  browser: async (
    // biome-ignore lint/correctness/noEmptyPattern: Playwright fixture signature requires object destructuring.
    {},
    use,
  ) => {
    // One Lightpanda CDP server per worker, on a free port. CDPServer.launch
    // waits for readiness and close() stops the process.
    const server = await CDPServer.launch()
    try {
      const browser = await chromium.connectOverCDP(server.wsEndpoint)
      await use(browser)
      await browser.close()
    } finally {
      await server.close()
    }
  },
  contextOptions: async ({ contextOptions }, use) => {
    await use({
      ...contextOptions,
      viewport: { width: 1280, height: 1024 },
    })
  },

  context: async ({ context }, use) => {
    // Exclude all e2e runs from Umami analytics.
    // https://docs.umami.is/docs/exclude-my-own-visits
    await context.addInitScript(() => {
      localStorage.setItem('umami.disabled', '1')
    })
    await use(context)
  },
  currencyPage: async ({ page }, use) => {
    await use(new CurrencyPage(page))
  },
  dpsCalcPage: async ({ page }, use) => {
    await use(new DpsCalcPage(page))
  },
  navigation: async ({ page }, use) => {
    await use(new Navigation(page))
  },
  seoPage: async ({ page }, use) => {
    await use(new SeoPage(page))
  },
})
