import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'

const { records } = JSON.parse(readFileSync(join(import.meta.dirname, '../../src/BSNrecords.json'), 'utf8'))

test.beforeEach(async ({ page, baseURL }) => {
    // Keep the run hermetic: the cards link to LAN hosts and the weather
    // plugin calls a third-party API, neither of which CI can reach.
    await page.route(url => url.origin !== new URL(baseURL).origin, route => route.abort())
})

test('renders a card for every record without script errors', async ({ page }) => {
    const pageErrors = []
    page.on('pageerror', error => pageErrors.push(error))

    await page.goto('/')

    const headings = page.locator('[appml-data] h3')
    await expect(headings).toHaveText(records.map(r => r.SiteName))

    // jquery-lazy copies data-src into src once AppML has rendered the cards.
    const firstLogo = page.locator('[appml-data] img.lazy').first()
    await expect(firstLogo).toHaveAttribute('src', `images/sitelogos/${records[0].SiteIcon}`)
    await expect.poll(() => firstLogo.evaluate(img => img.naturalWidth)).toBeGreaterThan(0)

    expect(pageErrors).toEqual([])
})

test('opens and closes the About modal', async ({ page }) => {
    await page.goto('/')
    const modal = page.locator('#aboutBSN')

    await page.getByRole('button', { name: 'BSNstatus' }).click()
    await expect(modal).toBeVisible()

    await modal.locator('.w3-closebtn').click()
    await expect(modal).toBeHidden()
})

test('serves the PWA manifest and activates the Workbox service worker', async ({ page, request }) => {
    await page.goto('/')

    const manifestHref = await page.locator('link[rel="manifest"]').first().getAttribute('href')
    const manifest = await (await request.get(manifestHref)).json()
    expect(manifest.name).toBe('BSNstatus')
    expect(manifest.icons.length).toBeGreaterThan(0)
    for (const icon of manifest.icons) {
        expect((await request.get(icon.src)).ok(), icon.src).toBe(true)
    }

    const workerUrl = await page.evaluate(async () => (await navigator.serviceWorker.ready).active.scriptURL)
    expect(new URL(workerUrl).pathname).toBe('/service-worker.js')
    const worker = await (await request.get('/service-worker.js')).text()
    expect(worker).toContain('precacheAndRoute')
})
