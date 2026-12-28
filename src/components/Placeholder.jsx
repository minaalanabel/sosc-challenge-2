// Temporary card for pages that are wired up but not built yet.
export default function Placeholder({ piece, points }) {
  return (
    <section className="rounded-xl border border-dashed border-stone-300 bg-white p-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-orange-700">
        Working part arrives in piece {piece}
      </p>
      <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-stone-700">
        {points.map((point) => (
          <li key={point} className="flex gap-3">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-700" />
            {point}
          </li>
        ))}
      </ul>
    </section>
  )
}
