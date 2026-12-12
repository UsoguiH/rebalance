// Thin line icons for the browse and component pages (24×24, drawn here).
const P: Record<string, string> = {
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  plus: "M12 5v14M5 12h14",
  folderPlus: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM12 10v6M9 13h6",
  filter: "M4 7h10M18 7h2M4 17h4M12 17h8M16 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM10 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  bookmark: "M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z",
  copy: "M9 9h10v10H9zM5 15V5h10",
  back: "M19 12H5M11 6l-6 6 6 6",
  arrow: "M5 12h14M13 6l6 6-6 6",
  x: "M6 6l12 12M18 6 6 18",
  replay: "M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4",
  link: "M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1.2 1.2M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1.2-1.2",
  external: "M14 5h5v5M19 5l-8 8M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4",
  panel: "M4 5h16v14H4zM15 5v14",
  chevronDown: "M7 10l5 5 5-5",
  check: "M5 12.5l4.5 4.5L19 7",
  claude: "M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4",
  menu: "M4 7h16M4 12h16M4 17h16",
  dice: "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01",
  chart: "M4 20V10M10 20V4M16 20v-7M21 20H3",
  pause: "M8.5 5v14M15.5 5v14",
  moon: "M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z",
  sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  bolt: "M13 2 4 14h7l-1 8 9-12h-7z",
  download: "M12 4v11M7 10l5 5 5-5M5 20h14",
  upload: "M12 20V9M7 14l5-5 5 5M5 4h14",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",
  layers: "M12 3 3 8l9 5 9-5zM3 13l9 5 9-5",
  chevronRight: "M9 6l6 6-6 6",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3",
};

export function Ico({ name, size = 20, color = "currentColor", stroke = 1.8 }: { name: string; size?: number; color?: string; stroke?: number }) {
  if (name === "bookmarkFill")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden style={{ color }}>
        <path d={P.bookmark} fill="currentColor" stroke="currentColor" strokeWidth={stroke} strokeLinejoin="round" />
      </svg>
    );
  if (name === "more")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden style={{ color }}>
        <circle cx="12" cy="5.5" r="1.9" fill="currentColor" />
        <circle cx="12" cy="12" r="1.9" fill="currentColor" />
        <circle cx="12" cy="18.5" r="1.9" fill="currentColor" />
      </svg>
    );
  if (name === "play")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden style={{ color }}>
        <path d="M7 4.8v14.4a1.3 1.3 0 0 0 2 1.1l11.4-7.2a1.3 1.3 0 0 0 0-2.2L9 3.7a1.3 1.3 0 0 0-2 1.1z" fill="currentColor" />
      </svg>
    );
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ display: "block", flex: "none", color }}>
      <path d={P[name] ?? P.plus} />
    </svg>
  );
}
