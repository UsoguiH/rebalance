import { useEffect, useRef, useState } from "react";

/**
 * Atlas's mark: Buddy's logo, a blue dot with a soft white diamond. The diamond's corners are
 * rounded by the same liquid filter his animation uses, so the still mark and his first frame match.
 */
export const MARK_BLUE = "#4d9bff";
export const MARK_GEM =
  "M80.9 62.4L80.2 62.5L78.0 63.2L74.4 64.5L69.7 66.3L64.2 68.6L58.3 71.2L52.5 73.9L47.2 76.5L42.6 78.8L39.3 80.7L37.3 81.9L36.6 82.3L36.5 81.6L36.0 79.3L34.9 75.6L33.5 70.7L31.6 65.0L29.5 59.0L27.2 53.0L25.1 47.5L23.1 42.8L21.5 39.4L20.5 37.3L20.1 36.6L20.8 36.5L23.0 35.8L26.6 34.5L31.3 32.7L36.8 30.4L42.7 27.8L48.5 25.1L53.8 22.5L58.4 20.2L61.7 18.3L63.7 17.1L64.4 16.7L64.5 17.4L65.0 19.7L66.1 23.4L67.5 28.3L69.4 34.0L71.5 40.0L73.8 46.0L75.9 51.5L77.9 56.2L79.5 59.6L80.5 61.7Z";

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
 * he spins, gets dizzy, shakes it off, hops) and melts back into it. A little after the app
 * opens, then again 4 seconds after each time he becomes the logo, and on every tap. He plays in a small transparent frame laid exactly over the mark,
 * loaded only when he is needed, so the app's start is not slowed by him.
 */
export function LiveMark({ size = 26, play, onDone }: { size?: number; play: number; onDone?: () => void }) {
  const done = useRef(onDone);
  done.current = onDone;
  const [doc, setDoc] = useState<string | null>(null);
  const [shown, setShown] = useState(false); // his first frame is up: the still mark steps aside
  const frame = useRef<HTMLIFrameElement>(null);
  const box = size * 6;

  useEffect(() => {
    if (!play) return setDoc(null), setShown(false); // switched off: back to the still mark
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
        done.current?.();
      }
    };
    addEventListener("message", on);
    const stuck = setTimeout(() => (setShown(false), setDoc(null), done.current?.()), 20000); // never leave him hanging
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
