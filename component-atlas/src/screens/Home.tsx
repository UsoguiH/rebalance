import { useMemo } from "react";
import { Finder, type Collection } from "../finder/Finder";
import { rigState, type Card } from "../finder/state";
import {
  allRooms,
  deleteRoom,
  toast,
  toggleFavorite,
  useStore,
} from "../lib/store";
import { enterRoom, openAdd, setUi } from "../lib/ui";
import { copyCode, copyForClaude } from "../lib/actions";
import { LOBBY_ID } from "../rooms";
import { B, Tip, type MenuItem } from "../ui/kit";
import { confirmDanger, startBuild } from "../lib/ui";
import { NEW_ID, newCard, roomCard } from "./cards";
import type { Item } from "../types";

/** The front door: every warehouse on one curved shelf. Pick one to walk in. */
export function Home() {
  const items = useStore((s) => s.items);
  const custom = useStore((s) => s.customRooms);

  const collections = useMemo<Collection[]>(() => {
    const { all, map } = allRooms();
    const byRoom = new Map<string, Item[]>();
    for (const it of items)
      byRoom.set(it.room, [...(byRoom.get(it.room) ?? []), it]);
    const rooms: Card[] = all.map((r) => roomCard(r, byRoom.get(r.id) ?? []));
    const loose = byRoom.get(LOBBY_ID);
    if (loose?.length)
      rooms.push(
        roomCard(
          {
            id: LOBBY_ID,
            name: "Unsorted",
            icon: "box",
            color: "#999",
            district: "custom",
            keywords: [],
            viewport: "desktop",
          },
          loose,
        ),
      );
    rooms.push(newCard());
    const label = (it: Item): Card => ({
      ...it,
      caption: map.get(it.room)?.name ?? "Unsorted",
    });
    const recent = [...items]
      .filter((i) => i.openedAt > 0)
      .sort((a, b) => b.openedAt - a.openedAt)
      .slice(0, 24)
      .map(label);
    const saved = items.filter((i) => i.favorite).map(label);
    const out: Collection[] = [
      { id: "rooms", label: "Warehouses", items: rooms },
    ];
    if (recent.length)
      out.push({ id: "recent", label: "Recent", items: recent });
    if (saved.length) out.push({ id: "saved", label: "Saved", items: saved });
    return out;
  }, [items, custom]);

  const isRoom = (c: Card) => !!c.roomRef;
  return (
    <Finder
      collections={collections}
      hint={{
        key: "home",
        node: (
          <Tip icon="layers">
            Pick a <B>warehouse</B>. Drag to look around, tap one to bring it close.
          </Tip>
        ),
      }}
      actionFor={(c) =>
        c.id === NEW_ID
          ? { label: "Build warehouse", run: startBuild }
          : isRoom(c)
            ? { label: "Open", run: () => enterRoom(c.roomRef!) }
            : { label: "Copy code", run: () => copyCode(c) }
      }
      secondaryFor={(c) =>
        c.id === NEW_ID || isRoom(c)
          ? undefined
          : { label: "Open", run: () => enterRoom(c.room, c.id) }
      }
      onEnter={(c) =>
        c.id === NEW_ID
          ? startBuild()
          : isRoom(c)
            ? enterRoom(c.roomRef!)
            : enterRoom(c.room, c.id)
      }
      menuFor={(c): MenuItem[] => {
        if (c.id === NEW_ID) return [];
        if (isRoom(c)) {
          const room = allRooms().map.get(c.roomRef!);
          const rows: MenuItem[] = [
            { label: "Open", icon: "enter", run: () => enterRoom(c.roomRef!) },
            {
              label: "Add component",
              icon: "plus",
              run: () => openAdd(c.roomRef!),
            },
          ];
          if (room?.custom)
            rows.push({
              label: "Delete warehouse",
              icon: "trash",
              danger: true,
              run: () =>
                confirmDanger(`Delete ${room.name}?`, `${room.name} and everything inside it will be removed.`, "Delete", () => {
                  rigState.activeId = null;
                  deleteRoom(room.id);
                  toast(`${room.name} removed`, undefined, "warn");
                }),
            });
          return rows;
        }
        return [
          {
            label: "Copy for Claude",
            icon: "claude",
            run: () => copyForClaude(c),
          },
          {
            label: c.favorite ? "Unsave" : "Save",
            icon: "star",
            run: () => toggleFavorite(c.id),
          },
          {
            label: "Full screen",
            icon: "expand",
            run: () => setUi({ fullId: c.id }),
          },
          {
            label: "Open in warehouse",
            icon: "enter",
            run: () => enterRoom(c.room, c.id),
          },
        ];
      }}
    />
  );
}
