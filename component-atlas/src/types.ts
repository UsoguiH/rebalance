export type Kind = "react" | "html";
export type Viewport = "mobile" | "tablet" | "desktop" | "square"; // square: logos, no device frame
export type Layout = "center" | "full";

/** One file of a component. A component has one file or many; the first is the one that is shown. */
export interface SourceFile {
  path: string;
  code: string;
}
/** The code of one component, kept apart from the list so the list stays small and opens fast. */
export interface Source {
  id: string;
  files: SourceFile[];
}

export interface Item {
  id: string;
  name: string;
  room: string; // room id
  tags: string[];
  words: string; // a small summary of the code, for search
  files: number; // how many files the component has
  kind: Kind;
  viewport: Viewport;
  layout: Layout;
  notes: string;
  /** Where you saw it (optional): a post, a site. */
  link?: string;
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
