import { test, expect } from '@playwright/test'
import { join, enterRoom } from './helpers.js'

const button = (page, name) => page.getByRole('button', { name, exact: true })
const chat = page => page.getByRole('textbox', { name: 'Tin nhắn', exact: true })
const articles = page => page.getByRole('article')

async function listenerCounts(page) {
  return page.evaluate(async () => {
    const { socket } = await import('/socket.js')
    return ['sync-board', 'draw-step', 'clear-board', 'chat-message']
      .map(event => socket.listeners(event).length)
  })
}

async function send(page, text) {
  await chat(page).fill(text)
  await chat(page).press('Enter')
  await expect(chat(page)).toHaveValue('')
}

test('TC15–20,24: chat, trùng tên, IME, thông báo và giữ vị trí đọc', async ({ page, context }) => {
  const peer = await context.newPage()
  await join(page, 'chat')
  await join(peer, 'chat')
  await expect(button(page, 'Gửi tin nhắn')).toBeDisabled()
  await chat(page).fill('   ')
  await chat(page).press('Enter')
  await expect(articles(page)).toHaveCount(0)

  await chat(page).fill('Xin chào')
  await chat(page).dispatchEvent('compositionstart')
  await chat(page).press('Enter')
  await chat(page).dispatchEvent('compositionend')
  await expect(articles(peer)).toHaveCount(0)
  await chat(page).fill('Xin chào')
  await chat(page).press('Shift+Enter')
  await chat(page).pressSequentially('<b>Mini</b>')
  await button(page, 'Gửi tin nhắn').click()
  await expect(articles(page)).toHaveAttribute('data-own', 'true')
  await expect(articles(peer)).toHaveAttribute('data-own', 'false')
  await expect(articles(peer).locator('p')).toHaveText('Xin chào\n<b>Mini</b>')
  await expect(articles(peer).locator('time')).toHaveText(/^\d\d:\d\d$/)
  await expect(articles(peer).locator('b')).toHaveCount(0)

  for (let i = 0; i < 3; i++) {
    await button(page, 'Đóng trò chuyện').click()
    await button(page, 'Trò chuyện').click()
  }
  await button(page, 'Đóng trò chuyện').click()
  await send(peer, 'Chào bạn')
  await expect(button(page, 'Trò chuyện').getByRole('status')).toHaveText('1')
  await button(page, 'Trò chuyện').click()
  await expect(articles(page)).toHaveCount(2)
  await expect(articles(page).last()).toHaveAttribute('data-own', 'false')
  await expect(button(page, 'Trò chuyện').getByRole('status')).toHaveCount(0)
  await send(peer, 'x'.repeat(2000))
  const log = page.getByRole('log')
  await expect(articles(page)).toHaveCount(3)
  await expect.poll(() => log.evaluate(el => el.scrollTop + el.clientHeight >= el.scrollHeight - 2)).toBe(true)
  expect(await log.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  await log.hover()
  await page.mouse.wheel(0, -4000)
  await expect.poll(() => log.evaluate(el => el.scrollTop)).toBe(0)
  await send(peer, 'Tin tiếp theo')
  await button(page, 'Xem tin nhắn mới').click()
  await expect(articles(page).last()).toBeInViewport()
})

test('TC21,22,24: kết nối lại, đổi phòng, không lặp tin nhắn', async ({ page, browser }) => {
  const peer = await browser.newPage()
  await join(peer, 'reconnect', 'An')
  await join(page, 'reconnect')
  await send(page, 'Tin trước khi mất mạng')
  // Đóng transport bằng mô phỏng offline của Chromium, giữ phòng sống ở tab khác.
  await page.context().setOffline(true)
  try {
    await expect(page.locator('canvas')).toHaveAttribute('aria-busy', 'true', { timeout: 10000 })
  } finally {
    await page.context().setOffline(false)
  }
  await expect(page.locator('canvas')).toHaveAttribute('aria-busy', 'false', { timeout: 12000 })
  await send(peer, 'Đã trở lại')
  await expect(articles(page)).toHaveCount(2)
  await expect(articles(page).first()).toHaveAttribute('data-own', 'true')
  expect(await listenerCounts(page)).toEqual([1, 1, 1, 1])
  await button(page, 'Rời phòng').click()
  await expect.poll(() => listenerCounts(page)).toEqual([0, 0, 0, 0])
  await enterRoom(page, 'khac')
  expect(await listenerCounts(page)).toEqual([1, 1, 1, 1])
  await expect(articles(page)).toHaveCount(0)
  await send(peer, 'Chỉ ở phòng cũ')
  await send(page, 'Phòng mới')
  await expect(articles(page)).toHaveCount(1)
  await expect(articles(peer)).toHaveCount(3)
  await peer.close()
})

test('TC26: ngăn chat trên điện thoại', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 720 })
  await join(page, 'mobile-chat')
  await button(page, 'Trò chuyện').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await send(page, 'Trò chuyện trên màn hình nhỏ')
  await expect(articles(page)).toBeInViewport()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(button(page, 'Trò chuyện')).toBeFocused()
})
