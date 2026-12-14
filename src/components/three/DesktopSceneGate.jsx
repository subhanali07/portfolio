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

const scheduleIdle = (task) => {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(task, { timeout: 2500 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(task, 600);
  return () => window.clearTimeout(id);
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
    let cancelPending = () => {};

    const updateScene = () => {
      requestId += 1;
      const currentRequestId = requestId;
      cancelPending();
      cancelPending = () => {};

      if (!media.matches || !supportsWebGL()) {
        setScene(null);
        root.classList.remove("three-scene-active");
        return;
      }

      root.classList.add("three-scene-active");
      cancelPending = scheduleIdle(() => {
        cancelPending = () => {};
        if (disposed || currentRequestId !== requestId || !media.matches) {
          return;
        }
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
      });
    };

    updateScene();
    media.addEventListener("change", updateScene);

    return () => {
      disposed = true;
      requestId += 1;
      cancelPending();
      media.removeEventListener("change", updateScene);
      root.classList.remove("three-scene-active");
    };
  }, []);

  return Scene ? <Scene /> : null;
};

export default DesktopSceneGate;
