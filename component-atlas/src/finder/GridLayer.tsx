import { memo, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { CONFIG } from "./config";
import { calculateGridDimensions, colsFor, matchesFilter, type Card, type Tile as TileData } from "./state";
import { Tile } from "./Tile";
import type { PreviewBg } from "../lib/preview";

/** One collection laid out as a grid. Mounts a few tiles per frame so switching never stutters. */
// Memoised: the shelf only re-renders when its cards, filter or focused card change, never per frame.
export const GridLayer = memo(function GridLayer({ items, gridVisible, transitionStartTime, interactive, filter = "all", bg }: { items: Card[]; gridVisible: boolean; transitionStartTime: number; interactive: boolean; filter?: string; bg: PreviewBg; activeId: number | null }) {
  const { mappedItems, filteredGridDims } = useMemo(() => {
    const spacing = CONFIG.itemSize + CONFIG.gap;
    const filteredCount = items.filter((it) => matchesFilter(it, filter)).length;
    const cols = colsFor(items.length);
    const filteredDims = calculateGridDimensions(filteredCount, cols);
    const originalDims = calculateGridDimensions(items.length, cols);
    const maxDelay = gridVisible ? CONFIG.enterStaggerDelay : CONFIG.exitStaggerDelay;
    let filteredIdx = 0;
    const mapped: TileData[] = items.map((it, i) => {
      const matches = matchesFilter(it, filter);
      let basePos;
      if (matches) {
        const col = filteredIdx % cols;
        const row = Math.floor(filteredIdx / cols);
        basePos = { x: col * spacing - filteredDims.width / 2 + spacing / 2, y: -(row * spacing) + filteredDims.height / 2 - spacing / 2 };
        filteredIdx++;
      } else {
        const col = i % cols;
        const row = Math.floor(i / cols);
        basePos = { x: col * spacing - originalDims.width / 2 + spacing / 2, y: -(row * spacing) + originalDims.height / 2 - spacing / 2 };
      }
      return { ...it, index: i, randomDelay: Math.random() * maxDelay, basePos, matchesFilter: matches };
    });
    return { mappedItems: mapped, filteredGridDims: filteredDims };
  }, [items, filter, gridVisible]);

  const [mountedCount, setMountedCount] = useState(gridVisible ? 0 : items.length);
  // a tile that has been shown stays mounted even if the list grows in front of it
  const shown = useRef(new Set<string>());
  useFrame(() => {
    if (mountedCount < mappedItems.length) setMountedCount((prev) => Math.min(prev + 5, mappedItems.length));
  });

  return (
    <>
      {mappedItems.map((t, i) =>
        i > mountedCount && !shown.current.has(t.id) ? null : (shown.current.add(t.id), (
          <Tile
            key={t.id}
            data={t}
            index={t.index}
            basePos={t.basePos}
            gridVisible={gridVisible}
            transitionStartTime={transitionStartTime}
            interactive={interactive && t.matchesFilter}
            matchesFilter={t.matchesFilter}
            gridHeight={filteredGridDims.height}
            bg={bg}
          />
        )),
      )}
    </>
  );
});
