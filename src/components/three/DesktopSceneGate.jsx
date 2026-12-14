import { useEffect, useLayoutEffect, useState } from "react";

const query =
  "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

const supportsWebGL = () => {
  const canvas = document.createElement("canvas");

  try {
    const context =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });

    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch (error) {
    console.warn("WebGL capability check failed; keeping the 2D portfolio.", error);
    return false;
  }
};

const DesktopSceneGate = () => {
  const [Scene, setScene] = useState(null);

  useLayoutEffect(() => {
    const media = window.matchMedia(query);
    const root = document.documentElement;
    const canRender = media.matches && supportsWebGL();
    if (canRender) root.classList.add("three-scene-active");
    else root.classList.remove("three-scene-active");
  }, []);

  useEffect(() => {
    const media = window.matchMedia(query);
    const root = document.documentElement;
    let disposed = false;
    let requestId = 0;

    const updateScene = () => {
      requestId += 1;
      const currentRequestId = requestId;

      if (!media.matches || !supportsWebGL()) {
        setScene(null);
        root.classList.remove("three-scene-active");
        return;
      }

      root.classList.add("three-scene-active");
      import("./PortfolioScene.jsx")
        .then((module) => {
          if (!disposed && currentRequestId === requestId && media.matches) {
            setScene(() => module.default);
          }
        })
        .catch((error) => {
          if (!disposed && currentRequestId === requestId) {
            console.error("Could not load the desktop 3D scene.", error);
            setScene(null);
            root.classList.remove("three-scene-active");
          }
        });
    };

    updateScene();
    media.addEventListener("change", updateScene);

    return () => {
      disposed = true;
      requestId += 1;
      media.removeEventListener("change", updateScene);
      root.classList.remove("three-scene-active");
    };
  }, []);

  return Scene ? <Scene /> : null;
};

export default DesktopSceneGate;
