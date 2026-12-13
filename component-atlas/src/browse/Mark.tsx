/** Atlas's mark: three boxes on a shelf, the middle one pulled forward. */
export function Mark({ color = "var(--ink)", size = 20 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden data-intro="mark" style={{ color }}>
      <rect x="2" y="9" width="6.5" height="6.5" rx="1.6" fill="currentColor" />
      <rect x="9.75" y="4" width="6.5" height="11.5" rx="1.6" fill="currentColor" />
      <rect x="17.5" y="9" width="6.5" height="6.5" rx="1.6" fill="currentColor" />
      <rect x="2" y="18.5" width="22" height="3.5" rx="1.75" fill="currentColor" />
    </svg>
  );
}
