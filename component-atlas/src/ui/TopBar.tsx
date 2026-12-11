import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { allRooms, useStore } from "../lib/store";
import { goHome, openAdd, openSearch, setView, useUi } from "../lib/ui";
import { Icon } from "../components/Icon";
import { BLUE, DarkMenu, FONT, Glyph, outlinePill, spring, STAGE_TOP, type MenuItem } from "./kit";
import { startBuild } from "./Switcher";

/** Atlas's mark: three boxes on a shelf, the middle one pulled forward. */
function Mark() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
      <rect x="2" y="9" width="6.5" height="6.5" rx="1.6" fill="#111" />
      <rect x="9.75" y="4" width="6.5" height="11.5" rx="1.6" fill="#111" />
      <rect x="17.5" y="9" width="6.5" height="6.5" rx="1.6" fill="#111" />
      <rect x="2" y="18.5" width="22" height="3.5" rx="1.75" fill="#111" />
    </svg>
  );
}

function Round({ children, label, onClick, active }: { children: ReactNode; label: string; onClick: () => void; active?: boolean }) {
  return (
    <motion.button
      onClick={onClick}
      aria-label={label}
      title={label}
      className="atlas-round"
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.92 }}
      transition={spring}
      style={{ ...outlinePill, width: 48, height: 48, flex: "none", borderRadius: 999, display: "grid", placeItems: "center", color: "#111", cursor: "pointer", background: active ? "#f2f2f3" : "#fff" }}
    >
      {children}
    </motion.button>
  );
}

/** Logo or back · search · Add · view · menu. A solid band, the shelves start below it. */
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
  const count = inRoom ? items.filter((i) => i.room === roomId).length : items.length;
  const label = inRoom ? (room?.name ?? "Unsorted") : "Search components";
  const nextView = view === "grid" ? "slider" : "grid";

  const rows: MenuItem[] = [
    { label: view === "grid" ? "Slider view" : "Grid view", icon: view === "grid" ? "stack" : "grid", run: () => setView(nextView) },
    { label: "New warehouse", icon: "box", run: startBuild },
    { label: "Add component", icon: "plus", run: () => openAdd(roomId ?? undefined) },
    inRoom ? { label: "All warehouses", icon: "layers", run: goHome } : { label: "Search", icon: "search", run: openSearch },
  ];

  return (
    <AnimatePresence>
      {!hidden && (
        <motion.header
          key="bar"
          initial={{ y: -STAGE_TOP, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -STAGE_TOP, opacity: 0 }}
          transition={spring}
          className="atlas-top"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            height: STAGE_TOP,
            zIndex: 150,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 12px",
            background: view === "slider" ? "#ffffff" : "#f0f0f0",
            transition: "background .4s ease",
            fontFamily: FONT,
          }}
        >
          <div className="atlas-row" style={{ display: "flex", alignItems: "center", gap: 8, width: "min(760px, 100%)" }}>
            {/* logo, or back once inside a warehouse */}
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={inRoom ? "back" : "logo"} initial={{ scale: 0.4, opacity: 0, rotate: -40 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} exit={{ scale: 0.4, opacity: 0, rotate: 40 }} transition={spring}>
                {inRoom ? (
                  <Round label="All warehouses" onClick={goHome}>
                    <Glyph name="back" size={22} stroke={2.4} />
                  </Round>
                ) : (
                  <Round label="Warehouses" onClick={goHome}>
                    <Mark />
                  </Round>
                )}
              </motion.div>
            </AnimatePresence>

            {/* search, showing where you are */}
            {!search ? (
              <motion.button
                layoutId="address"
                onClick={openSearch}
                transition={spring}
                whileTap={{ scale: 0.98 }}
                className="atlas-search"
                style={{ ...outlinePill, flex: 1, minWidth: 0, height: 48, borderRadius: 999, display: "flex", alignItems: "center", gap: 10, padding: "0 16px", cursor: "text", color: "#111", fontFamily: FONT }}
              >
                <span style={{ color: "#6e6e73", display: "grid", flex: "none" }}>
                  <Glyph name="search" size={21} stroke={2.2} />
                </span>
                <span style={{ flex: 1, minWidth: 0, textAlign: "left", position: "relative", height: 24, overflow: "hidden" }}>
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.span
                      key={label}
                      initial={{ y: 16, opacity: 0, filter: "blur(4px)" }}
                      animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                      exit={{ y: -16, opacity: 0, filter: "blur(4px)" }}
                      transition={{ ...spring, filter: { duration: 0.2 } }}
                      style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 17, lineHeight: "24px", fontWeight: 500, whiteSpace: "nowrap", color: inRoom ? "#111" : "#6e6e73" }}
                    >
                      {room && (
                        <span className="atlas-room-icon" style={{ display: "grid", color: "#3a3a3c" }}>
                          <Icon name={room.icon} size={17} strokeWidth={2} />
                        </span>
                      )}
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{label}</span>
                      <span className="atlas-count" style={{ color: "#a1a1a6", fontWeight: 400, fontSize: 15 }}>
                        {count.toLocaleString()}
                      </span>
                    </motion.span>
                  </AnimatePresence>
                </span>
              </motion.button>
            ) : (
              <div style={{ flex: 1, height: 48 }} />
            )}

            {/* add: the one blue thing on the page */}
            <motion.button
              onClick={() => openAdd(roomId ?? undefined)}
              whileHover={{ scale: 1.03, filter: "brightness(1.06)" }}
              whileTap={{ scale: 0.95 }}
              transition={spring}
              aria-label="Add component"
              className="atlas-add"
              style={{ flex: "none", height: 48, borderRadius: 999, border: "none", background: BLUE, color: "#fff", display: "flex", alignItems: "center", gap: 6, padding: "0 18px 0 14px", fontSize: 16, fontWeight: 600, fontFamily: FONT, cursor: "pointer" }}
            >
              <Glyph name="plus" size={18} stroke={2.6} />
              Add
            </motion.button>

            {/* view: grid ↔ slider */}
            <motion.button
              layout
              onClick={() => setView(nextView)}
              whileTap={{ scale: 0.95 }}
              transition={spring}
              aria-label={view === "grid" ? "Slider view" : "Grid view"}
              title={view === "grid" ? "Slider view" : "Grid view"}
              className="atlas-view"
              style={{ flex: "none", height: 48, minWidth: 48, borderRadius: 999, border: "none", background: "#111", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "0 16px", fontSize: 16, fontWeight: 600, fontFamily: FONT, cursor: "pointer", overflow: "hidden" }}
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
                  <Glyph name={view === "grid" ? "stack" : "grid"} size={18} stroke={2.1} />
                </motion.span>
              </AnimatePresence>
              <span className="atlas-view-label">{view === "grid" ? "Slider" : "Grid"}</span>
            </motion.button>

            <div style={{ position: "relative", flex: "none" }}>
              <Round label="Menu" onClick={() => setMenu((m) => !m)} active={menu}>
                <Glyph name="menu" size={22} stroke={2.4} />
              </Round>
              <DarkMenu open={menu} items={rows} onClose={() => setMenu(false)} origin="top right" style={{ top: 58, right: 0 }} />
            </div>
          </div>
          <style>{`
            @media (max-width: 560px) {
              .atlas-row { gap: 6px !important; }
              .atlas-round, .atlas-view { width: 44px !important; min-width: 44px !important; height: 44px !important; padding: 0 !important; }
              .atlas-add { height: 44px !important; padding: 0 14px 0 11px !important; font-size: 15px !important; }
              .atlas-search { height: 44px !important; padding: 0 12px !important; gap: 8px !important; }
              .atlas-search span { font-size: 16px !important; }
              .atlas-view-label, .atlas-count, .atlas-room-icon { display: none !important; }
            }
          `}</style>
        </motion.header>
      )}
    </AnimatePresence>
  );
}
