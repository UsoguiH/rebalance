import { setDense, useDense } from "../lib/layout";

// The 2 / 3 cards-per-row switch. The picture shows how the grid looks now.
export function PerRow({ size = 36 }: { size?: number }) {
  const dense = useDense();
  const n = dense ? 3 : 2;
  const w = (18 - (n - 1) * 2.5) / n;
  return (
    <button
      aria-label={`Cards per row: ${n}`}
      title={dense ? "Show 2 per row" : "Show 3 per row"}
      aria-pressed={dense}
      onClick={() => setDense(!dense)}
      style={{ flex: "none", width: size, height: size, borderRadius: 999, border: "none", background: "none", display: "grid", placeItems: "center", cursor: "pointer", color: "var(--ink)" }}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
        {Array.from({ length: n }, (_, i) => (
          <g key={i}>
            <rect x={1 + i * (w + 2.5)} y={1} width={w} height={8} rx={n === 3 ? 1.6 : 2.2} />
            <rect x={1 + i * (w + 2.5)} y={11} width={w} height={8} rx={n === 3 ? 1.6 : 2.2} />
          </g>
        ))}
      </svg>
    </button>
  );
}
