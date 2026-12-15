export function reply(ack, result) {
  if (typeof ack === 'function') ack(result)
}

// Chỉ dùng thông tin do bộ quản lý phòng ghi nhận sau khi gia nhập.
export function activeMember(socket, context, data, ack) {
  const member = context.getMember(socket)
  const channel = member?.channel ?? member?.roomId
  if (!member || !socket.rooms.has(channel)
    || (data?.roomId !== undefined && data.roomId !== member.roomId)) {
    reply(ack, { ok: false, error: 'Bạn chưa tham gia phòng này.' })
    return null
  }
  return { ...member, channel }
}
