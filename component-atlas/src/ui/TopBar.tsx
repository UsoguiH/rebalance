import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { allRooms, useStore } from "../lib/store";
import { goHome, openAdd, openSearch, setView, useUi } from "../lib/ui";
import { Icon } from "../components/Icon";
import {
  Circle,
  DarkMenu,
  FONT,
  Glyph,
  spring,
  whitePill,
  type MenuItem,
} from "./kit";
import { startBuild } from "./Switcher";

/** Back · where you are (tap to search) · more. Floats over the top of every screen. */
export function TopBar() {
  const screen = useUi((u) => u.screen);
  const roomId = useUi((u) => u.roomId);
  const search = useUi((u) => u.search);
  const view = useUi((u) => u.view);
  const hidden = useUi((u) => !!u.sheet || u.switching);
  const items = useStore((s) => s.items);
  const [menu, setMenu] = useState(false);
  const inRoom = screen === "room";
  const room = inRoom && roomId ? allRooms().map.get(roomId) : undefined;
  const count = inRoom
    ? items.filter((i) => i.room === roomId).length
    : items.length;
  const label = inRoom ? (room?.name ?? "Unsorted") : "Warehouses";

  const rows: MenuItem[] = inRoom
    ? [
        {
          label: "Add component",
          icon: "plus",
          run: () => openAdd(roomId ?? undefined),
        },
        { label: "New warehouse", icon: "box", run: startBuild },
        { label: "All warehouses", icon: "layers", run: goHome },
      ]
    : [
        { label: "New warehouse", icon: "box", run: startBuild },
        { label: "Add component", icon: "plus", run: () => openAdd() },
        { label: "Search", icon: "search", run: openSearch },
      ];

  return (
    <AnimatePresence>
      {!hidden && (
        <motion.div
          key="bar"
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -80, opacity: 0 }}
          transition={spring}
          style={{
            position: "fixed",
            top: 14,
            left: 0,
            right: 0,
            zIndex: 150,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 10,
            padding: "0 14px",
            pointerEvents: "none",
            fontFamily: FONT,
          }}
        >
          <AnimatePresence initial={false} mode="popLayout">
            {inRoom && (
              <motion.div
                key="back"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={spring}
                style={{ pointerEvents: "auto" }}
              >
                <Circle label="All warehouses" onClick={goHome}>
                  <Glyph name="back" size={22} stroke={2.4} />
                </Circle>
              </motion.div>
            )}
          </AnimatePresence>

          {!search ? (
            <motion.button
              layout
              layoutId="address"
              onClick={openSearch}
              transition={spring}
              whileTap={{ scale: 0.98 }}
              style={{
                ...whitePill,
                pointerEvents: "auto",
                height: 48,
                borderRadius: 999,
                width: `min(420px, calc(100vw - ${inRoom ? 220 : 162}px))`,
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "0 16px 0 18px",
                cursor: "text",
                color: "#111",
                fontFamily: FONT,
              }}
            >
              <span style={{ color: "#3a3a3c", display: "grid" }}>
                {room ? (
                  <Icon name={room.icon} size={18} strokeWidth={2} />
                ) : (
                  <Glyph name="layers" size={18} />
                )}
              </span>
              <span
                style={{
                  flex: 1,
                  minWidth: 0,
                  textAlign: "center",
                  position: "relative",
                  height: 22,
                  overflow: "hidden",
                }}
              >
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={label}
                    initial={{ y: 14, opacity: 0, filter: "blur(4px)" }}
                    animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                    exit={{ y: -14, opacity: 0, filter: "blur(4px)" }}
                    transition={spring}
                    style={{
                      display: "block",
                      fontSize: 16,
                      fontWeight: 500,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {label}{" "}
                    <span style={{ color: "#a1a1a6", fontWeight: 400 }}>
                      · {count.toLocaleString()}
                    </span>
                  </motion.span>
                </AnimatePresence>
              </span>
              <span style={{ color: "#3a3a3c", display: "grid" }}>
                <Glyph name="search" size={18} stroke={2.2} />
              </span>
            </motion.button>
          ) : (
            <div
              style={{ height: 48, width: `min(420px, calc(100vw - ${inRoom ? 220 : 162}px))` }}
            />
          )}

          <div style={{ pointerEvents: "auto" }}>
            <Circle
              label={view === "grid" ? "Slider view" : "Grid view"}
              onClick={() => setView(view === "grid" ? "slider" : "grid")}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={view}
                  initial={{ rotate: -90, scale: 0.3, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ rotate: 90, scale: 0.3, opacity: 0 }}
                  transition={spring}
                  style={{ display: "grid" }}
                >
                  <Glyph name={view === "grid" ? "stack" : "grid"} size={20} stroke={2.1} />
                </motion.span>
              </AnimatePresence>
            </Circle>
          </div>

          <div style={{ position: "relative", pointerEvents: "auto" }}>
            <Circle
              label="More"
              onClick={() => setMenu((m) => !m)}
              active={menu}
            >
              <Glyph name="more" size={22} stroke={3} />
            </Circle>
            <DarkMenu
              open={menu}
              items={rows}
              onClose={() => setMenu(false)}
              origin="top right"
              style={{ top: 58, right: 0 }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
