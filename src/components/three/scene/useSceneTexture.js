import { useEffect, useState } from "react";
import * as THREE from "three";

export const useTextureUrl = (url) => {
  const [texture, setTexture] = useState(null);

  useEffect(() => {
    if (!url) return undefined;
    let active = true;
    let loadedTexture;
    const image = new Image();

    image.onload = () => {
      if (!active) return;
      loadedTexture = new THREE.CanvasTexture(image);
      loadedTexture.colorSpace = THREE.SRGBColorSpace;
      loadedTexture.needsUpdate = true;
      setTexture(loadedTexture);
    };
    image.onerror = (error) => {
      console.error(`Could not load scene texture: ${url}`, error);
    };
    image.src = url;

    return () => {
      active = false;
      image.onload = null;
      image.onerror = null;
      loadedTexture?.dispose();
    };
  }, [url]);

  return texture;
};
