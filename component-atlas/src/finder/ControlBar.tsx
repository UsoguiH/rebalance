import { useState, type CSSProperties, type ReactNode } from "react";
import { DarkMenu, FONT as UI_FONT, Glyph, whitePill, type MenuItem } from "../ui/kit";
import { AnimatePresence, motion } from "framer-motion";

// The demo's "island" control bar: one glass pill that morphs between three states —
// browsing (zoom + collections + filters), zoomed in (just −), and a selection (one action).
const islandTransition = { type: "spring" as const, stiffness: 500, damping: 30, mass: 1 };
const FONT = UI_FONT;

export type Choice = { id: string; label: string };

export function ControlBar({
  collections,
  current,
  onSwitch,
  onZoomIn,
  onZoomOut,
  isZoomedIn,
  hasActiveSelection,
  filters,
  filter,
  onFilter,
  action,
  secondary,
  menu,
  onAdd,
  mode = "grid",
}: {
  collections: Choice[];
  current: string;
  onSwitch: (id: string) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  isZoomedIn: boolean;
  hasActiveSelection: boolean;
  filters: Choice[];
  filter: string;
  onFilter: (id: string) => void;
  action: { label: string; run: () => void };
  secondary?: { label: string; run: () => void };
  menu?: MenuItem[];
  /** A plain "+ Add" at the end of the island, so adding is never hidden in a menu. */
  onAdd?: () => void;
  /** The slider always has a card in the middle: tabs and its action share the island. */
  mode?: "grid" | "slider";
}) {
  const showFilters = filters.length > 1;
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="control-bar-container" style={{ position: "absolute", bottom: 40, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "flex-end", zIndex: 100, pointerEvents: "none", fontFamily: FONT }}>
      <motion.div
        className="control-bar-island"
        layout
        transition={islandTransition}
        style={{
          ...whitePill,
          borderRadius: 32,
          padding: 6,
          display: "flex",
          alignItems: "center",
          pointerEvents: "auto",
          height: 56,
          overflow: "hidden",
        }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {mode === "slider" ? (
            <motion.div
              key="slider-mode"
              initial={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
              transition={{ ...islandTransition, opacity: { duration: 0.2 } }}
              style={{ display: "flex", alignItems: "center", gap: 4 }}
            >
              {collections.length > 1 && (
                <>
                  <div className="slider-tabs" style={{ display: "flex", gap: 2 }}>
                    {collections.map((c) => (
                      <TabButton key={c.id} isActive={current === c.id} onClick={() => onSwitch(c.id)} layoutId="sliderTab">
                        {c.label}
                      </TabButton>
                    ))}
                  </div>
                  <div style={{ width: 1, height: 24, background: "rgba(0,0,0,0.08)", margin: "0 4px" }} />
                </>
              )}
              {menu && menu.length > 0 && (
                <motion.button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="control-button"
                  aria-label="More"
                  whileHover={{ backgroundColor: "rgba(0,0,0,0.05)" }}
                  whileTap={{ scale: 0.9 }}
                  style={{ width: 44, height: 44, borderRadius: 999, border: "none", background: menuOpen ? "rgba(0,0,0,0.06)" : "transparent", color: "#111", display: "grid", placeItems: "center", cursor: "pointer" }}
                >
                  <Glyph name="more" size={22} stroke={3} />
                </motion.button>
              )}
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.button
                  key={action.label}
                  onClick={action.run}
                  initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
                  transition={{ ...islandTransition, filter: { duration: 0.2 } }}
                  whileTap={{ scale: 0.95 }}
                  className="island-action"
                  style={{ background: "#000", color: "#fff", border: "none", borderRadius: 24, padding: "0 24px", height: 44, fontSize: 16, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", whiteSpace: "nowrap", fontFamily: FONT }}
                >
                  {action.label}
                </motion.button>
              </AnimatePresence>
              {onAdd && <AddButton onClick={onAdd} />}
            </motion.div>
          ) : hasActiveSelection ? (
            <motion.div
              key="action-mode"
              initial={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
              transition={{ ...islandTransition, opacity: { duration: 0.2 } }}
              style={{ display: "flex", alignItems: "center", gap: 4 }}
            >
              {menu && menu.length > 0 && (
                <motion.button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="control-button"
                  aria-label="More"
                  whileHover={{ backgroundColor: "rgba(0,0,0,0.05)" }}
                  whileTap={{ scale: 0.9 }}
                  style={{ width: 44, height: 44, borderRadius: 999, border: "none", background: menuOpen ? "rgba(0,0,0,0.06)" : "transparent", color: "#111", display: "grid", placeItems: "center", cursor: "pointer" }}
                >
                  <Glyph name="more" size={22} stroke={3} />
                </motion.button>
              )}
              {secondary && (
                <motion.button
                  onClick={secondary.run}
                  className="tab-button"
                  whileHover={{ backgroundColor: "rgba(0,0,0,0.05)" }}
                  whileTap={{ scale: 0.95 }}
                  style={{ border: "none", background: "transparent", color: "#111", borderRadius: 24, padding: "0 18px", height: 44, fontSize: 14, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap", fontFamily: FONT }}
                >
                  {secondary.label}
                </motion.button>
              )}
              <motion.button
                onClick={action.run}
                whileTap={{ scale: 0.95 }}
                className="island-action"
                style={{ background: "#000", color: "#fff", border: "none", borderRadius: 24, padding: "0 24px", height: 44, fontSize: 16, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", whiteSpace: "nowrap", fontFamily: FONT }}
              >
                {action.label}
              </motion.button>
            </motion.div>
          ) : isZoomedIn ? (
            <motion.div
              key="compact-mode"
              initial={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
              transition={{ ...islandTransition, opacity: { duration: 0.2 } }}
              style={{ display: "flex", alignItems: "center", gap: 6 }}
            >
              <ControlButton icon="remove" onClick={onZoomOut} label="Zoom out" />
              {onAdd && <AddButton onClick={onAdd} />}
            </motion.div>
          ) : (
            <motion.div
              key="expanded-mode"
              initial={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
              transition={{ ...islandTransition, opacity: { duration: 0.2 } }}
              style={{ display: "flex", alignItems: "center", gap: 8 }}
            >
              <ControlButton icon="add" onClick={onZoomIn} label="Zoom in" />
              {collections.length > 1 && (
                <>
                  <motion.div
                    layout
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 24 }}
                    transition={{ delay: 0.1 }}
                    style={{ width: 1, background: "rgba(0,0,0,0.08)", margin: "0 2px", boxShadow: "0 0 1px rgba(255, 255, 255, 0.3)" }}
                  />
                  <div style={{ display: "flex", gap: 2 }}>
                    {collections.map((c) => (
                      <TabButton key={c.id} isActive={current === c.id} onClick={() => onSwitch(c.id)}>
                        {c.label}
                      </TabButton>
                    ))}
                  </div>
                </>
              )}
              {showFilters && (
                <div className="desktop-filters">
                  <motion.div
                    layout
                    initial={{ opacity: 0, scaleX: 0 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    transition={islandTransition}
                    style={{ width: 1, height: 24, background: "rgba(0,0,0,0.08)", margin: "0 6px", transformOrigin: "center" }}
                  />
                  <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={islandTransition} style={{ display: "flex", gap: 4 }}>
                    {filters.map((f) => (
                      <FilterChip key={f.id} isActive={filter === f.id} onClick={() => onFilter(f.id)} layoutGroup="desktop">
                        {f.label}
                      </FilterChip>
                    ))}
                  </motion.div>
                </div>
              )}
              {onAdd && <AddButton onClick={onAdd} />}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <DarkMenu
        open={menuOpen && (hasActiveSelection || mode === "slider") && !!menu}
        items={menu ?? []}
        onClose={() => setMenuOpen(false)}
        style={{ bottom: 66, left: "50%", marginLeft: -118, pointerEvents: "auto" }}
      />

      {/* phones: filters ride above the bar */}
      <AnimatePresence>
        {showFilters && !isZoomedIn && !hasActiveSelection && mode === "grid" && (
          <motion.div
            className="mobile-filters"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={islandTransition}
            style={{ position: "absolute", bottom: 70, left: 0, right: 0, display: "none", justifyContent: "center", pointerEvents: "none" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                ...whitePill,
                borderRadius: 20,
                padding: "6px 8px",
                gap: 4,
                pointerEvents: "auto",
              }}
            >
              {filters.map((f) => (
                <FilterChip key={"m-" + f.id} isActive={filter === f.id} onClick={() => onFilter(f.id)} layoutGroup="mobile">
                  {f.label}
                </FilterChip>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .desktop-filters { display: flex; align-items: center; }
        .mobile-filters { display: none !important; }
        @media (max-height: 800px) {
          .control-bar-container { bottom: 24px !important; }
          .control-bar-island { height: 48px !important; border-radius: 24px !important; padding: 4px !important; }
        }
        @media (max-height: 650px) {
          .control-bar-container { bottom: 16px !important; }
          .control-bar-island { height: 44px !important; }
        }
        @media (max-width: 768px) {
          .control-bar-container { bottom: 20px !important; }
          .control-bar-island { height: 48px !important; padding: 4px !important; }
          .island-add { height: 40px !important; }
        }
        @media (max-width: 480px) {
          .control-bar-container { bottom: 16px !important; }
          .control-bar-island { height: 44px !important; }
          .control-button { width: 36px !important; height: 36px !important; }
          .island-action { height: 40px !important; padding: 0 20px !important; font-size: 16px !important; }
          .island-add { height: 36px !important; padding: 0 14px 0 10px !important; }
          .tab-button { padding: 6px 10px !important; font-size: 12px !important; }
          .slider-tabs .tab-button { padding: 6px 8px !important; }
          .filter-chip { padding: 8px 13px !important; font-size: 14px !important; }
          .filter-chip { max-width: 108px; overflow: hidden; text-overflow: ellipsis; }
          .mobile-filters { bottom: 60px !important; }
        }
        @media (max-width: 374px) {
          .filter-chip { max-width: 84px; padding: 8px 10px !important; }
        }
      `}</style>
    </div>
  );
}

/** The one thing people come to do: big, black, written out. */
function AddButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      layout="position"
      onClick={onClick}
      whileTap={{ scale: 0.95 }}
      className="island-add"
      aria-label="Add component"
      style={{ background: "#111", color: "#fff", border: "none", borderRadius: 999, padding: "0 18px 0 14px", height: 44, fontSize: 16, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", fontFamily: FONT, flexShrink: 0 }}
    >
      <Glyph name="plus" size={20} stroke={2.6} />
      Add
    </motion.button>
  );
}

export function ControlButton({ onClick, icon, label, style }: { onClick: () => void; icon: "add" | "remove"; label: string; style?: CSSProperties }) {
  return (
    <motion.button
      layout="position"
      onClick={onClick}
      className="control-button"
      whileHover={{ scale: 1.05, backgroundColor: "rgba(0,0,0,0.05)" }}
      whileTap={{ scale: 0.9 }}
      transition={{ duration: 0.2 }}
      style={{ width: 44, height: 44, borderRadius: "50%", border: "none", background: "transparent", color: "#111", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", outline: "none", ...style }}
      aria-label={label}
      title={label}
    >
      {/* magnifier, so zoom never reads as "add" */}
      <Glyph name={icon === "add" ? "zoomIn" : "zoomOut"} size={21} stroke={2.2} />
    </motion.button>
  );
}

export function TabButton({ children, isActive, onClick, layoutId = "activeTabIndicator" }: { children: ReactNode; isActive: boolean; onClick: () => void; layoutId?: string }) {
  return (
    <motion.button
      layout
      onClick={onClick}
      className="tab-button"
      style={{
        position: "relative",
        border: "none",
        background: "transparent",
        color: isActive ? "#000" : "#666",
        padding: "8px 16px",
        borderRadius: 20,
        fontSize: 14,
        fontWeight: 600,
        cursor: "pointer",
        whiteSpace: "nowrap",
        zIndex: 1,
        transition: "color 0.2s ease",
        fontFamily: FONT,
      }}
    >
      {children}
      {isActive && (
        <motion.div
          layoutId={layoutId}
          transition={islandTransition}
          style={{
            position: "absolute",
            inset: 0,
            background: "#f0f0f1",
            borderRadius: 20,
            zIndex: -1,
          }}
        />
      )}
    </motion.button>
  );
}

export function FilterChip({ children, isActive, onClick, layoutGroup = "default" }: { children: ReactNode; isActive: boolean; onClick: () => void; layoutGroup?: string }) {
  return (
    <motion.button
      layout
      onClick={onClick}
      className="filter-chip"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.95 }}
      transition={islandTransition}
      style={{ position: "relative", border: "none", background: "transparent", color: isActive ? "#fff" : "#555", padding: "9px 16px", borderRadius: 999, fontSize: 15, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap", zIndex: 1, fontFamily: FONT }}
    >
      {isActive && <motion.div layoutId={`activeFilterIndicator-${layoutGroup}`} transition={islandTransition} style={{ position: "absolute", inset: 0, background: "rgba(0, 0, 0, 0.85)", borderRadius: 999, zIndex: -1 }} />}
      {!isActive && <div style={{ position: "absolute", inset: 0, background: "rgba(0, 0, 0, 0.05)", borderRadius: 999, zIndex: -1 }} />}
      {children}
    </motion.button>
  );
}

/** The island's glass, for other bars that should match it. */
export const islandStyle: CSSProperties = {
  background: "linear-gradient(135deg, rgba(255, 240, 235, 0.4) 0%, rgba(255, 255, 255, 0.3) 50%, rgba(245, 235, 255, 0.4) 100%)",
  backdropFilter: "blur(40px) saturate(200%)",
  WebkitBackdropFilter: "blur(40px) saturate(200%)",
  borderRadius: 32,
  border: "1px solid rgba(255, 255, 255, 0.3)",
  boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.5)",
};
export { islandTransition, FONT };
