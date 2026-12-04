import { defineConfig, devices } from '@playwright/test'

const port = 4173

export default defineConfig({
    testDir: 'test/e2e',
    forbidOnly: !!process.env.CI,
    reporter: process.env.CI ? [['github'], ['list']] : 'list',
    use: {
        baseURL: `http://localhost:${port}`,
        trace: 'retain-on-failure',
    },
    projects: [
        { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    ],
    // The dev server compiles the production webpack config, so the page under
    // test runs the same bundles that ship in the nginx image.
    webServer: {
        command: `npx webpack serve --port ${port} --no-client-overlay`,
        url: `http://localhost:${port}`,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
    },
})
