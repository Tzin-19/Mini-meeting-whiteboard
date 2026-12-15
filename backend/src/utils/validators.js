const isCoordinate = value => Number.isFinite(value) && value >= 0 && value <= 1

export function validStroke(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false
  const { x0, y0, x1, y1, cx, cy, size, color, tool, clientStepId } = data
  return [x0, y0, x1, y1].every(isCoordinate)
    && ((cx === undefined && cy === undefined) || (isCoordinate(cx) && isCoordinate(cy)))
    && Number.isInteger(size) && size >= 1 && size <= 50
    && typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color)
    && (tool === 'pen' || tool === 'eraser')
    && (clientStepId === undefined || (Number.isSafeInteger(clientStepId) && clientStepId >= 0))
}

export function validMessage(value) {
  return typeof value === 'string' && value.length <= 2000 && value.trim().length > 0
}
