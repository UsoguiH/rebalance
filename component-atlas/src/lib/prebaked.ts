// Pictures of the components the app ships with, made ahead of time (scripts/bake-posters.cjs),
// so a new library opens to ready pictures instead of making each one on the phone.
// Key: `${hash}:${viewport}:${bg}` → the crop the picture shows. Files: public/posters/<hash>-<viewport>-<bg>.webp
import type { Crop } from "./posters";

export const PREBAKED: Record<string, Crop> = {
  "39e6e3f542065:square:dark": {
    "x": 0,
    "y": 0,
    "w": 600,
    "h": 600
  },
  "8e22381822c4:mobile:dark": {
    "x": 0,
    "y": 0,
    "w": 390,
    "h": 844
  },
  "514704c41a13:mobile:dark": {
    "x": 0,
    "y": 0,
    "w": 390,
    "h": 844
  },
  "84a05bed2fee:mobile:dark": {
    "x": 0,
    "y": 0,
    "w": 390,
    "h": 844
  },
  "08d0065e27eb:mobile:dark": {
    "x": 0,
    "y": 0,
    "w": 390,
    "h": 844
  }
};
