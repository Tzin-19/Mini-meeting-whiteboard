import { readFile } from 'node:fs/promises'
import { test, expect } from '@playwright/test'
import { PNG } from 'pngjs'
import { join } from './helpers.js'

const white = [255, 255, 255, 255]
const blue = [37, 99, 235, 255]
const red = [239, 68, 68, 255]
const green = [22, 163, 74, 255]

const button = (page, name) => page.getByRole('button', { name, exact: true })
const size = page => page.getByRole('slider', { name: 'Độ dày nét' })
const paper = page => page.locator('canvas')

async function at(page, x, y) {
  const box = await paper(page).boundingBox()
  return [box.x + x * box.width, box.y + y * box.height]
}

async function stroke(page, start, end) {
  await page.mouse.move(...await at(page, ...start))
  await page.mouse.down()
  await page.mouse.move(...await at(page, ...end), { steps: 10 })
  await page.mouse.up()
}

async function expectPixel(page, x, y, rgba) {
  // Chromium có thể làm tròn lệch 1/255 ở chỗ nối hai đoạn được khử răng cưa.
  await expect.poll(() => paper(page).evaluate((canvas, [u, v, expected]) => {
    const ctx = canvas.getContext('2d')
    const { data } = ctx.getImageData(canvas.width * u, canvas.height * v, 1, 1)
    return Math.max(...expected.map((value, i) => Math.abs(value - data[i])))
  }, [x, y, rgba]), { message: `Pixel tại (${x}, ${y})` }).toBeLessThanOrEqual(1)
}

async function expectBlank(page) {
  await expect.poll(() => paper(page).evaluate(canvas => {
    const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)
    return data.every(channel => channel === 255)
  })).toBe(true)
}

test('TC01, 02, 03, 05, 06, 09, 10, 11, 13, 14 – nét đồng thời, tẩy, vào sau và đổi khổ', async ({ page, context }) => {
  const peer = await context.newPage()
  await peer.setViewportSize({ width: 1000, height: 740 })
  await join(page, 'net-ve')
  await join(peer, 'net-ve', 'Trinh')
  await size(page).fill('30')
  await page.mouse.click(...await at(page, 0.5, 0.25))
  await expectPixel(peer, 0.5, 0.25, blue)

  await button(page, 'Màu #EF4444').click()
  await button(peer, 'Màu #16A34A').click()
  await size(peer).fill('20')
  await Promise.all([
    stroke(page, [0.2, 0.5], [0.8, 0.5]),
    stroke(peer, [0.5, 0.65], [0.5, 0.9]),
  ])
  await expectPixel(page, 0.5, 0.75, green)
  await expectPixel(peer, 0.5, 0.5, red)
  // Độ dày 30 trên trục cao 800: cách tâm 8 điểm vẫn đỏ, cách 24 điểm là trắng.
  await expectPixel(peer, 0.4, 0.51, red)
  await expectPixel(peer, 0.4, 0.53, white)
  await button(peer, 'Tẩy').click()
  await size(peer).fill('50')
  await stroke(peer, [0.5, 0.4], [0.5, 0.6])
  await expectPixel(page, 0.5, 0.5, white)

  const late = await context.newPage()
  await join(late, 'net-ve', 'An')
  const before = await paper(page).boundingBox()
  await page.setViewportSize({ width: 840, height: 620 })
  await expect.poll(async () => (await paper(page).boundingBox()).width).not.toBe(before.width)
  for (const client of [page, peer, late]) {
    const { width, height } = await paper(client).boundingBox()
    expect(width / height).toBeCloseTo(1.5, 2)
    await expectPixel(client, 0.5, 0.25, blue)
    await expectPixel(client, 0.3, 0.5, red)
    await expectPixel(client, 0.5, 0.5, white)
    await expectPixel(client, 0.5, 0.75, green)
  }
})

test('TC09, 12 – chọn mã HEX và đọc pixel PNG đã tải', async ({ page }) => {
  await join(page, 'anh')
  await button(page, 'Màu tùy chỉnh').click()
  await page.getByLabel('Mã màu HEX').fill('#115522')
  await button(page, 'Chọn màu').click()
  await size(page).fill('32')
  await stroke(page, [0.2, 0.5], [0.8, 0.5])
  await button(page, 'Tẩy').click()
  await page.mouse.click(...await at(page, 0.5, 0.5))

  const [download] = await Promise.all([
    page.waitForEvent('download'), button(page, 'Tải ảnh PNG').click(),
  ])
  expect(download.suggestedFilename()).toMatch(/^whiteboard-anh-\d+\.png$/)
  const { width, height, data } = PNG.sync.read(await readFile(await download.path()))
  expect(width).toBeGreaterThanOrEqual(2400)
  expect(width / height).toBe(1.5)
  for (const [x, y, rgba] of [[0, 0, white], [0.25, 0.5, [17, 85, 34, 255]], [0.5, 0.5, white]]) {
    const index = 4 * (Math.floor(y * height) * width + Math.floor(x * width))
    expect(Array.from(data.subarray(index, index + 4))).toEqual(rgba)
  }
})

test('TC07, 08, 27, 28 – vào giữa nét và xóa khi người khác còn giữ bút', async ({ page, context }) => {
  await join(page, 'xoa')
  await size(page).fill('30')
  await page.mouse.move(...await at(page, 0.1, 0.5))
  await page.mouse.down()
  await page.mouse.move(...await at(page, 0.4, 0.5), { steps: 6 })
  const peer = await context.newPage()
  await join(peer, 'xoa', 'Trinh')
  await expectPixel(peer, 0.2, 0.5, blue)
  await page.mouse.move(...await at(page, 0.9, 0.5), { steps: 8 })
  await expectPixel(peer, 0.6, 0.5, blue)
  await button(peer, 'Xóa bảng').click()
  await button(peer, 'Hủy').click()
  await expectPixel(peer, 0.2, 0.5, blue)
  await button(peer, 'Xóa bảng').click()
  await button(peer, 'Xóa tất cả').click()
  await expectBlank(page)
  await page.mouse.move(...await at(page, 0.95, 0.9))
  await page.mouse.up()
  const late = await context.newPage()
  await join(late, 'xoa', 'An')
  for (const client of [page, peer, late]) await expectBlank(client)
})

test.describe('TC26 – cảm ứng', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 })
  test('vẽ, tẩy, xoay ngang và không cuộn trang', async ({ page }) => {
    await join(page, 'cam-ung')
    await size(page).fill('40')
    await button(page, 'Màu #EF4444').tap()
    await expect(button(page, 'Màu #EF4444')).toHaveAttribute('aria-pressed', 'true')
    const session = await page.context().newCDPSession(page)
    const touch = async (type, u) => {
      const [x, y] = await at(page, u, 0.5)
      await session.send('Input.dispatchTouchEvent', {
        type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }],
      })
    }
    await touch('touchStart', 0.2)
    await expectPixel(page, 0.2, 0.5, red)
    await touch('touchMove', 0.5)
    await expectPixel(page, 0.3, 0.5, red)
    await touch('touchMove', 0.8)
    await touch('touchEnd', 0.8)
    await expectPixel(page, 0.4, 0.5, red)
    await button(page, 'Tẩy').tap()
    await expect(paper(page)).toHaveAttribute('data-tool', 'eraser')
    await page.touchscreen.tap(...await at(page, 0.4, 0.5))
    await expectPixel(page, 0.4, 0.5, white)
    expect(await page.evaluate(() => [scrollX, scrollY])).toEqual([0, 0])
    await page.setViewportSize({ width: 844, height: 390 })
    await expect(paper(page)).toBeInViewport({ ratio: 0.99 })
    await expectPixel(page, 0.4, 0.5, white)
    await expectPixel(page, 0.7, 0.5, red)
  })
})
