import { useEffect, useRef, useState } from "react";

/**
 * Atlas's mark: Buddy's logo, a blue dot with a soft white diamond. The diamond's corners are
 * rounded by the same liquid filter his animation uses, so the still mark and his first frame match.
 */
export const MARK_BLUE = "#4d9bff";
export const MARK_GEM =
  "M74.4 59.6L73.9 59.8L72.1 60.3L69.3 61.3L65.6 62.8L61.3 64.6L56.7 66.6L52.1 68.7L47.9 70.8L44.3 72.6L41.7 74.1L40.1 75.0L39.6 75.4L39.5 74.8L39.0 73.0L38.2 70.0L37.1 66.2L35.6 61.7L33.9 57.0L32.2 52.2L30.5 47.9L28.9 44.2L27.7 41.5L26.9 39.9L26.6 39.4L27.1 39.2L28.9 38.7L31.7 37.7L35.4 36.2L39.7 34.4L44.3 32.4L48.9 30.3L53.1 28.2L56.7 26.4L59.3 24.9L60.9 24.0L61.4 23.6L61.5 24.2L62.0 26.0L62.8 29.0L63.9 32.8L65.4 37.3L67.1 42.0L68.8 46.8L70.5 51.1L72.1 54.8L73.3 57.5L74.1 59.1Z";

export function Mark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden style={{ display: "block", overflow: "visible" }}>
      <defs>
        <filter id="atlas-goo" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="3.5" />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11" />
        </filter>
      </defs>
      <circle className="bm-dot" cx="50" cy="50" r="50" fill={MARK_BLUE} />
      <g filter="url(#atlas-goo)">
        <path className="bm-gem" d={MARK_GEM} fill="#fff" />
      </g>
    </svg>
  );
}

/**
 * The mark in the top bar, alive: Buddy comes out of it (he jumps, the diamond melts into his eyes,
 * he spins, gets dizzy, shakes it off, hops) and melts back into it. Once a little after the app
 * opens, and again on every tap. He plays in a small transparent frame laid exactly over the mark,
 * loaded only when he is needed, so the app's start is not slowed by him.
 */
export function LiveMark({ size = 26, play }: { size?: number; play: number }) {
  const [doc, setDoc] = useState<string | null>(null);
  const [shown, setShown] = useState(false); // his first frame is up: the still mark steps aside
  const frame = useRef<HTMLIFrameElement>(null);
  const box = size * 6;

  useEffect(() => {
    if (!play) return;
    let live = true;
    import("../lib/buddyFrame").then(({ buddyDoc }) => live && setDoc(buddyDoc(size / 2)));
    return () => {
      live = false;
    };
  }, [play, size]);

  useEffect(() => {
    if (!doc) return;
    const on = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || !e.data || typeof e.data.buddy !== "string") return;
      if (e.data.buddy === "ready") setShown(true);
      if (e.data.buddy === "done") {
        setShown(false);
        setDoc(null);
      }
    };
    addEventListener("message", on);
    const stuck = setTimeout(() => (setShown(false), setDoc(null)), 20000); // never leave him hanging
    return () => {
      removeEventListener("message", on);
      clearTimeout(stuck);
    };
  }, [doc]);

  return (
    <span style={{ position: "relative", display: "block", width: size, height: size, flex: "none" }}>
      <span style={{ display: "block", opacity: shown ? 0 : 1 }}>
        <Mark size={size} />
      </span>
      {doc && (
        <iframe
          ref={frame}
          key={play}
          title=""
          aria-hidden
          tabIndex={-1}
          sandbox="allow-scripts"
          srcDoc={doc}
          style={{
            position: "absolute",
            left: (size - box) / 2,
            top: (size - box) / 2,
            width: box,
            height: box,
            border: 0,
            background: "transparent",
            colorScheme: "light",
            pointerEvents: "none",
            zIndex: 30,
            opacity: shown ? 1 : 0,
          }}
        />
      )}
    </span>
  );
}
