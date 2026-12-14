import {
  createElement,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useFrame, useThree } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import * as THREE from "three";
import { tools } from "../../../lib/techData";
import { ToonMesh } from "./SceneMaterials";

const FEATURED_TECH = [
  "Claude",
  "Gemini",
  "Opencode",
  "Claude Code",
  "Hermes",
  "Linux",
];

const ORBIT_MIN_HEIGHT = 3.62;

const badgeItems = FEATURED_TECH.map((name) =>
  tools.find((tool) => tool.name === name),
)
  .filter(Boolean)
  .map((item, index) => ({
    ...item,
    id: `tech:${item.name}`,
    phase: index * ((Math.PI * 2) / FEATURED_TECH.length) + index * 0.37,
    orbitRadius: 2.55 + (index % 3) * 0.34,
    orbitSpeed: (index % 2 ? -1 : 1) * (0.1 + (index % 4) * 0.015),
    orbitHeight: ORBIT_MIN_HEIGHT + (index % 2) * 0.12,
    orbitWobble: 0.28 + (index % 3) * 0.12,
    heightBob: 0.05 + (index % 3) * 0.02,
  }));

const BADGE_TEXTURE_SIZE = 256;
const BADGE_TEXTURE_SCALE = 2;

const makeBadgeSvg = (item) => {
  const isDarkBrand =
    ["#000000", "#181717", "#1a1a1a"].includes(item.color.toLowerCase());
  const iconColor = isDarkBrand ? item.color : "#1A1A1A";
  const markup = renderToStaticMarkup(
    createElement(item.Icon, {
      color: iconColor,
      size: "144px",
      width: 144,
      height: 144,
    }),
  ).replace(/currentColor/g, iconColor);

  return markup.replace(/<svg\b([^>]*)>/, (_, attributes) => {
    const cleanAttributes = attributes
      .replace(/\sxmlns="[^"]*"/, "")
      .replace(/\swidth="[^"]*"/, "")
      .replace(/\sheight="[^"]*"/, "");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${BADGE_TEXTURE_SIZE}" height="${BADGE_TEXTURE_SIZE}"${cleanAttributes}>`;
  });
};

const drawBadge = (context, item, image) => {
  const background = ["#000000", "#181717", "#1a1a1a"].includes(
    item.color.toLowerCase(),
  )
    ? "#FFFDF7"
    : item.color;
  context.clearRect(0, 0, BADGE_TEXTURE_SIZE, BADGE_TEXTURE_SIZE);
  context.save();
  context.scale(BADGE_TEXTURE_SCALE, BADGE_TEXTURE_SCALE);
  context.fillStyle = background;
  context.beginPath();
  context.roundRect(6, 6, 116, 116, 24);
  context.fill();
  if (image) {
    context.drawImage(image, 30, 26, 68, 68);
  } else {
    context.fillStyle = "#1A1A1A";
    context.font = "bold 72px Caveat, cursive";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(item.name.slice(0, 1), 64, 65);
  }
  context.strokeStyle = "#1A1A1A";
  context.lineWidth = 6;
  context.beginPath();
  context.roundRect(6, 6, 116, 116, 24);
  context.stroke();
  context.restore();
};

const useBadgeTexture = (item) => {
  const [texture, setTexture] = useState(null);
  const svg = useMemo(() => {
    if (!item?.Icon) return "";
    try {
      return makeBadgeSvg(item);
    } catch (error) {
      console.error(`Could not create the ${item.name} icon markup.`, error);
      return "";
    }
  }, [item]);

  useEffect(() => {
    if (!item) return undefined;
    let active = true;
    let createdTexture;
    const canvas = document.createElement("canvas");
    canvas.width = BADGE_TEXTURE_SIZE;
    canvas.height = BADGE_TEXTURE_SIZE;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Unable to create a tech badge canvas.");

    const finish = (image) => {
      if (!active) return;
      drawBadge(context, item, image);
      createdTexture = new THREE.CanvasTexture(canvas);
      createdTexture.colorSpace = THREE.SRGBColorSpace;
      createdTexture.needsUpdate = true;
      setTexture(createdTexture);
    };

    if (!svg) {
      finish(null);
      return () => {
        active = false;
        createdTexture?.dispose();
      };
    }

    const image = new Image();
    image.onload = () => finish(image);
    image.onerror = (error) => {
      console.error(`Could not load the ${item.name} icon texture.`, error);
      finish(null);
    };
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

    return () => {
      active = false;
      image.onload = null;
      image.onerror = null;
      createdTexture?.dispose();
    };
  }, [item, svg]);

  return texture;
};

const Sticker = ({
  item,
  registry,
  hoveredBadge,
  velocity,
  index,
  geometry,
  faceGeometry,
}) => {
  const groupRef = useRef(null);
  const badgeTexture = useBadgeTexture(item);
  const info = useMemo(
    () => ({
      id: item.id,
      name: item.name,
      level: item.Level,
    }),
    [item.Level, item.id, item.name],
  );
  const baseTilt = ((index % 3) - 1) * 0.04;

  useLayoutEffect(() => {
    const node = groupRef.current;
    if (!node) return undefined;
    node.userData.badgeInfo = { ...info, node };
    registry.current.push(node);
    return () => {
      registry.current = registry.current.filter((entry) => entry !== node);
    };
  }, [info, registry]);

  useFrame(({ clock }, delta) => {
    const node = groupRef.current;
    if (!node) return;
    const selected = hoveredBadge.current?.id === item.id;
    const now = clock.elapsedTime;
    const scroll = THREE.MathUtils.clamp(velocity.current.value, -1, 1);
    const step = 1 - Math.exp(-Math.min(delta, 0.05) * 10);
    const scaleTarget = selected ? 1.1 : 1;
    const angle =
      item.phase +
      now * item.orbitSpeed +
      Math.sin(now * 0.23 + item.phase) * item.orbitWobble;
    const radius =
      item.orbitRadius + Math.sin(now * 0.37 + item.phase * 2.1) * 0.16;

    node.position.set(
      Math.cos(angle) * radius,
      item.orbitHeight +
        (0.5 + 0.5 * Math.sin(now * 0.61 + item.phase * 1.7)) * item.heightBob,
      Math.sin(angle) * radius * 0.72,
    );
    node.rotation.set(
      Math.sin(now * 0.42 + item.phase) * 0.05 + scroll * 0.08,
      Math.sin(now * 0.55 + item.phase) * 0.1,
      baseTilt + Math.sin(now * 0.36 + item.phase) * 0.04,
    );
    node.scale.x += (scaleTarget - node.scale.x) * step;
    node.scale.y += (scaleTarget - node.scale.y) * step;
    node.scale.z += (scaleTarget - node.scale.z) * step;
  });

  return (
    <group ref={groupRef} name={`tech-badge-${item.name}`} rotation={[0, 0, baseTilt]}>
      <ToonMesh color="#FFF8EF">
        <primitive object={geometry} attach="geometry" dispose={null} />
      </ToonMesh>
      <mesh
        geometry={faceGeometry}
        position={[0, 0, 0.034]}
        name={item.name}
      >
        <meshBasicMaterial
          map={badgeTexture ?? null}
          transparent
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};

export const Icons = ({
  groupRef,
  hoveredBadge,
  onBadgeHover,
  pointer,
  registry,
  velocity,
}) => {
  const raycaster = useRef(new THREE.Raycaster());
  const ndc = useRef(new THREE.Vector2());
  const frameRef = useRef(0);
  const { camera, size } = useThree();
  const geometry = useMemo(
    () => new RoundedBoxGeometry(0.72, 0.72, 0.06, 3, 0.09),
    [],
  );
  const faceGeometry = useMemo(
    () => new THREE.PlaneGeometry(0.615, 0.615),
    [],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      faceGeometry.dispose();
    },
    [faceGeometry, geometry],
  );

  useEffect(() => {
    const clearHover = () => {
      hoveredBadge.current = null;
      onBadgeHover(null);
    };
    const handlePointerMove = (event) => {
      pointer.current.x = (event.clientX / size.width) * 2 - 1;
      pointer.current.y = -(event.clientY / size.height) * 2 + 1;
      if (frameRef.current) return;
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = 0;
        ndc.current.set(pointer.current.x, pointer.current.y);
        raycaster.current.setFromCamera(ndc.current, camera);
        const intersections = raycaster.current.intersectObjects(
          registry.current,
          true,
        );
        let current = intersections[0]?.object ?? null;
        while (current && !current.userData.badgeInfo) {
          current = current.parent;
        }
        const badge = current?.userData.badgeInfo ?? null;
        if (hoveredBadge.current?.id === badge?.id) return;
        hoveredBadge.current = badge;
        onBadgeHover(badge);
      });
    };
    const handlePointerOut = (event) => {
      if (event.relatedTarget) return;
      clearHover();
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerout", handlePointerOut);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerout", handlePointerOut);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [
    camera,
    hoveredBadge,
    onBadgeHover,
    pointer,
    registry,
    size.height,
    size.width,
  ]);

  return (
    <group ref={groupRef}>
      {badgeItems.map((item, index) => (
        <Sticker
          key={item.id}
          item={item}
          index={index}
          registry={registry}
          hoveredBadge={hoveredBadge}
          velocity={velocity}
          geometry={geometry}
          faceGeometry={faceGeometry}
        />
      ))}
    </group>
  );
};
