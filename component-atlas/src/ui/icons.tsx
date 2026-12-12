// Animated, solid icons from Jiggicons (the free set: https://jiggicons.com/terms).
// Each one plays its own spring motion when the button it sits in is hovered, focused or tapped.
import type { JiggiconComponent } from "jiggicons-react";
import Home from "jiggicons-react/icons/home";
import Folder from "jiggicons-react/icons/folder";
import Clock from "jiggicons-react/icons/clock";
import Star from "jiggicons-react/icons/star";
import Cube from "jiggicons-react/icons/cube";
import Upload from "jiggicons-react/icons/upload";
import ToggleLeft from "jiggicons-react/icons/toggle-left";
import Bot from "jiggicons-react/icons/bot";
import Eye from "jiggicons-react/icons/eye";
import Rocket from "jiggicons-react/icons/rocket";
import Confetti from "jiggicons-react/icons/confetti";
import Bookmark from "jiggicons-react/icons/bookmark";
import Saved from "jiggicons-react/icons/saved";
import Send from "jiggicons-react/icons/send";
import Download from "jiggicons-react/icons/download";

export const JI = { home: Home, folder: Folder, clock: Clock, star: Star, cube: Cube, upload: Upload, toggle: ToggleLeft, bot: Bot, eye: Eye, rocket: Rocket, confetti: Confetti, bookmark: Bookmark, saved: Saved, send: Send, download: Download } satisfies Record<string, JiggiconComponent>;
export type JName = keyof typeof JI;

export function J({ name, size = 22, outline }: { name: JName; size?: number; outline?: boolean }) {
  const C = JI[name];
  return <C variant={outline ? "outline" : "solid"} size={size} animate="hover" style={{ display: "block", flex: "none" }} />;
}
