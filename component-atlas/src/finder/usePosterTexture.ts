import { useEffect, useState } from "react";
import * as THREE from "three";

const loader = new THREE.TextureLoader();
const textures = new Map<string, THREE.Texture>();

/** A GPU texture for a poster URL (shared between tiles), or null while it loads. */
export function usePosterTexture(url: string | null) {
  const [tex, setTex] = useState<THREE.Texture | null>(() => (url ? textures.get(url) ?? null : null));
  useEffect(() => {
    if (!url) return setTex(null);
    const hit = textures.get(url);
    if (hit) return setTex(hit);
    let live = true;
    loader.load(url, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      textures.set(url, t);
      if (live) setTex(t);
    });
    return () => {
      live = false;
    };
  }, [url]);
  return tex;
}
