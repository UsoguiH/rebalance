import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";

// A grid that only keeps the cards near the screen on the page.
// 20 cards or 5,000: the page holds about the same few dozen, so scrolling the 1,000th card
// costs what the first one did. Rows all have one height (every card has the same shape),
// so where each row sits is simple arithmetic: no measuring every card.

type Props<T> = {
  items: T[];
  scroller: RefObject<HTMLElement | null>;
  minCol: number; // smallest card width before a column is dropped
  /** A fixed number of columns instead (the 3-per-row choice on a phone). */
  fixedCols?: number;
  colGap: number;
  rowGap: number;
  keyOf: (it: T) => string;
  render: (it: T, index: number) => ReactNode;
  /** One more card after the last one (the Add card). */
  tail?: ReactNode;
};

export function VirtualGrid<T>({ items, scroller, minCol, fixedCols, colGap, rowGap, keyOf, render, tail }: Props<T>) {
  const box = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [cardH, setCardH] = useState(0);
  const [range, setRange] = useState({ start: 0, end: 4 });

  const cols = fixedCols ?? Math.max(1, Math.floor((width + colGap) / (minCol + colGap)));
  const rowH = (cardH || 340) + rowGap;
  const count = items.length + (tail ? 1 : 0);
  const rows = Math.ceil(count / cols);

  // width of the grid → columns
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  // height of one card, read from the first card on the page (all cards share it)
  useLayoutEffect(() => {
    const el = probe.current?.firstElementChild as HTMLElement | null;
    if (!el) return;
    const ro = new ResizeObserver(() => el.offsetHeight && setCardH(el.offsetHeight));
    ro.observe(el);
    if (el.offsetHeight) setCardH(el.offsetHeight);
    return () => ro.disconnect();
  }, [range.start, cols, count]);

  // which rows are near the screen
  useEffect(() => {
    const sc = scroller.current;
    const el = box.current;
    if (!sc || !el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const top = el.getBoundingClientRect().top - sc.getBoundingClientRect().top; // grid top, relative to the visible area
      const view = sc.clientHeight;
      const over = view * 1.2; // a screen and a bit above and below, so fast flings never show gaps
      const start = Math.max(0, Math.floor((-top - over) / rowH));
      const end = Math.min(rows, Math.ceil((view - top + over) / rowH));
      setRange((r) => (r.start === start && r.end === end ? r : { start, end }));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    sc.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      sc.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [scroller, rowH, rows]);

  const first = range.start * cols;
  const last = Math.max(first, range.end * cols);
  const slice = items.slice(first, last);
  const showTail = tail && items.length >= first && items.length < last;

  return (
    <div ref={box} style={{ position: "relative", height: rows ? rows * rowH - rowGap : 0 }}>
      <div
        ref={probe}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          transform: `translateY(${range.start * rowH}px)`,
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          columnGap: colGap,
          rowGap,
        }}
      >
        {slice.map((it, i) => (
          <div key={keyOf(it)}>{render(it, first + i)}</div>
        ))}
        {showTail && <div key="__tail">{tail}</div>}
      </div>
    </div>
  );
}
