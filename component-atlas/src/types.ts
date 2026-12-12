export type Kind = "react" | "html";
export type Viewport = "mobile" | "tablet" | "desktop";
export type Layout = "center" | "full";

export interface Item {
  id: string;
  name: string;
  room: string; // room id
  tags: string[];
  code: string;
  kind: Kind;
  viewport: Viewport;
  layout: Layout;
  notes: string;
  favorite: boolean;
  uses: number; // times copied
  hash: string;
  createdAt: number;
  updatedAt: number;
  openedAt: number;
}

export interface Room {
  id: string;
  name: string;
  icon: string; // key into icon set
  color: string; // hex
  district: string;
  keywords: string[];
  viewport: Viewport;
  custom?: boolean;
}

export interface District {
  id: string;
  name: string;
  x: number; // centre of the district in world space
  y: number;
}
