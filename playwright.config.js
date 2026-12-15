import { existsSync } from 'node:fs'
import { defineConfig } from '@playwright/test'

// Tách cổng kiểm thử để không ảnh hưởng phòng demo đang chạy.
const channel = process.env.BROWSER_CHANNEL ||
  (existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined)

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  timeout: 60000,
  use: { baseURL: 'http://127.0.0.1:5176', channel, viewport: { width: 1366, height: 850 } },
  globalSetup: './e2e/servers.js',
})
