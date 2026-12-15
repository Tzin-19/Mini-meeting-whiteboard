export default function BrushSizePicker({ size, setSize }) {
  return (
    <label className="wb-size" data-tip="Độ dày nét">
      <span className="wb-sample" aria-hidden="true">
        <span style={{ width: 3 + size * 0.32 }} />
      </span>
      <input
        type="range" aria-label="Độ dày nét" min="1" max="50"
        value={size} onChange={event => setSize(Number(event.target.value))}
        style={{ '--fill': `${(size - 1) / 49 * 100}%` }}
      />
      <output aria-label="Độ dày hiện tại">{size}</output>
    </label>
  )
}
