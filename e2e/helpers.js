import { expect } from '@playwright/test'

export async function join(page, roomId, userName = 'Thọ') {
  await page.goto('/')
  await enterRoom(page, roomId, userName)
}

export async function enterRoom(page, roomId, userName = 'Thọ') {
  await page.getByLabel('Tên của bạn').fill(userName)
  await page.getByLabel('Mã phòng', { exact: true }).fill(roomId)
  await page.getByRole('button', { name: 'Vào phòng' }).click()
  await expect(page.locator('canvas')).toHaveAttribute('aria-busy', 'false', { timeout: 12000 })
  await expect(page.getByText('Đã kết nối', { exact: true })).toBeAttached()
}
