import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import catDoodle from "../../../assets/cat.svg";
import { SCENE_CONFIG } from "./sceneConfig";
import { Chair } from "./Chair";
import { Developer } from "./Developer";
import { Screens } from "./Screens";
import { useSceneMaterials } from "./SceneMaterialsContext";
import { BlobShadow, ToonInstances, ToonMesh } from "./SceneMaterials";
import { useTextureUrl } from "./useSceneTexture";

const keyLayout = [];
for (let row = 0; row < 3; row += 1) {
  for (let column = 0; column < 10; column += 1) {
    keyLayout.push({
      x: (column - 4.5) * 0.083,
      z: (row - 1) * 0.075,
      scaleX: 1,
    });
  }
}
for (let column = 0; column < 9; column += 1) {
  keyLayout.push({
    x: (column - 4) * 0.093,
    z: 0.15,
    scaleX: column === 4 ? 2.5 : 1,
  });
}

const keyCount = keyLayout.length;
const deskmatStitches = [];
for (let index = 0; index < 19; index += 1) {
  const x = -1.08 + index * 0.12;
  deskmatStitches.push(
    { position: [x, 1.965, -0.18] },
    { position: [x, 1.965, 0.62] },
  );
}
for (let index = 0; index < 5; index += 1) {
  const z = -0.08 + index * 0.15;
  deskmatStitches.push(
    { position: [-1.17, 1.965, z], rotation: [0, Math.PI / 2, 0] },
    { position: [1.17, 1.965, z], rotation: [0, Math.PI / 2, 0] },
  );
}
const createShadowTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create the scene shadow texture.");
  const gradient = context.createRadialGradient(64, 64, 4, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255,255,255,0.28)");
  gradient.addColorStop(0.55, "rgba(255,255,255,0.14)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
};
const createWoodTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create the desk wood texture.");
  context.fillStyle = "#E8C9A0";
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (let index = 0; index < 38; index += 1) {
    const y = (index / 38) * canvas.height;
    context.strokeStyle =
      index % 4 === 0
        ? "rgba(110,75,42,0.11)"
        : "rgba(255,248,239,0.16)";
    context.lineWidth = index % 5 === 0 ? 2 : 1;
    context.beginPath();
    context.moveTo(0, y);
    context.bezierCurveTo(
      canvas.width * 0.3,
      y + Math.sin(index * 2.3) * 8,
      canvas.width * 0.7,
      y - Math.cos(index * 1.7) * 7,
      canvas.width,
      y + Math.sin(index) * 4,
    );
    context.stroke();
  }
  context.strokeStyle = "rgba(109,73,43,0.1)";
  context.lineWidth = 2;
  [42, 168, 390].forEach((x) => {
    context.beginPath();
    context.ellipse(x, 132, 26, 11, 0.1, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.ellipse(x, 132, 13, 5, 0.1, 0, Math.PI * 2);
    context.stroke();
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
};
const drawRugRosette = (context, x, y, radius, palette, rotation = 0) => {
  context.save();
  context.translate(x, y);
  context.rotate(rotation);
  for (let petal = 0; petal < 8; petal += 1) {
    context.save();
    context.rotate((petal * Math.PI) / 4);
    context.beginPath();
    context.ellipse(0, -radius * 0.54, radius * 0.25, radius * 0.5, 0, 0, Math.PI * 2);
    context.fillStyle = petal % 2 ? palette.gold : palette.teal;
    context.strokeStyle = "rgba(58,36,24,0.7)";
    context.lineWidth = Math.max(3, radius * 0.035);
    context.fill();
    context.stroke();
    context.restore();
  }
  context.beginPath();
  context.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
  context.fillStyle = palette.madder;
  context.strokeStyle = "rgba(58,36,24,0.7)";
  context.lineWidth = Math.max(3, radius * 0.035);
  context.fill();
  context.stroke();
  context.restore();
};
const drawRugBoteh = (context, x, y, size, color, rotation = 0) => {
  context.save();
  context.translate(x, y);
  context.rotate(rotation);
  context.beginPath();
  context.moveTo(0, size);
  context.bezierCurveTo(-size * 0.95, size * 0.3, -size * 0.62, -size * 0.48, 0, -size);
  context.bezierCurveTo(size * 0.62, -size * 0.48, size * 0.95, size * 0.3, 0, size);
  context.closePath();
  context.fillStyle = color;
  context.strokeStyle = "rgba(58,36,24,0.7)";
  context.lineWidth = Math.max(3, size * 0.08);
  context.fill();
  context.stroke();
  context.beginPath();
  context.moveTo(0, size * 0.62);
  context.bezierCurveTo(size * 0.24, size * 0.18, -size * 0.25, -size * 0.12, size * 0.06, -size * 0.58);
  context.strokeStyle = "#F3E6C8";
  context.lineWidth = Math.max(2, size * 0.045);
  context.stroke();
  context.restore();
};
const drawRugPalmette = (context, x, y, size, color, rotation = 0) => {
  context.save();
  context.translate(x, y);
  context.rotate(rotation);
  context.strokeStyle = "rgba(58,36,24,0.7)";
  context.lineWidth = Math.max(3, size * 0.07);
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(0, size);
  context.bezierCurveTo(-size * 0.18, size * 0.55, -size * 0.75, size * 0.2, -size * 0.55, -size * 0.35);
  context.bezierCurveTo(-size * 0.35, -size * 0.78, -size * 0.04, -size * 0.48, 0, 0);
  context.bezierCurveTo(size * 0.04, -size * 0.48, size * 0.35, -size * 0.78, size * 0.55, -size * 0.35);
  context.bezierCurveTo(size * 0.75, size * 0.2, size * 0.18, size * 0.55, 0, size);
  context.closePath();
  context.fill();
  context.stroke();
  context.restore();
};
const createPersianRugTexture = (palette, field) => {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1620;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create the Persian rug texture.");
  context.fillStyle = field;
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (let band = 0; band < 11; band += 1) {
    context.fillStyle = band % 2
      ? "rgba(164,51,43,0.018)"
      : "rgba(31,47,85,0.014)";
    context.fillRect(0, band * 150, canvas.width, 72);
  }

  const border = 112;
  context.strokeStyle = palette.ink;
  context.lineWidth = 6;
  context.strokeRect(35, 35, canvas.width - 70, canvas.height - 70);
  context.lineWidth = 42;
  context.strokeStyle = palette.madder;
  context.strokeRect(border, border, canvas.width - border * 2, canvas.height - border * 2);
  context.lineWidth = 10;
  context.strokeStyle = palette.gold;
  context.strokeRect(border + 18, border + 18, canvas.width - (border + 18) * 2, canvas.height - (border + 18) * 2);

  for (let x = border + 54; x < canvas.width - border; x += 116) {
    drawRugPalmette(context, x, border + 68, 34, palette.teal, Math.PI);
    drawRugPalmette(context, x + 58, canvas.height - border - 68, 34, palette.terracotta);
  }
  for (let y = border + 58; y < canvas.height - border; y += 112) {
    drawRugRosette(context, border + 60, y, 26, palette, Math.PI / 8);
    drawRugRosette(context, canvas.width - border - 60, y, 26, palette, Math.PI / 8);
  }

  context.strokeStyle = palette.navy;
  context.lineWidth = 5;
  for (const inset of [54, 80, 106]) {
    context.beginPath();
    for (let x = inset; x <= canvas.width - inset; x += 26) {
      context.lineTo(x, inset + ((Math.round(x / 26) % 2) * 11));
    }
    context.stroke();
    context.beginPath();
    for (let x = inset; x <= canvas.width - inset; x += 26) {
      context.lineTo(x, canvas.height - inset - ((Math.round(x / 26) % 2) * 11));
    }
    context.stroke();
  }

  for (const [x, y, rotation] of [
    [170, 165, 0],
    [canvas.width - 170, 165, Math.PI / 2],
    [170, canvas.height - 165, -Math.PI / 2],
    [canvas.width - 170, canvas.height - 165, Math.PI],
  ]) {
    drawRugBoteh(context, x, y, 110, palette.navy, rotation);
    drawRugRosette(context, x, y, 48, palette, rotation);
  }

  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  for (const y of [centerY - 420, centerY + 420]) {
    drawRugRosette(context, centerX, y, 126, palette, Math.PI / 8);
    drawRugBoteh(context, 430, y, 108, palette.terracotta, -Math.PI / 2);
    drawRugBoteh(context, canvas.width - 430, y, 108, palette.teal, Math.PI / 2);
  }
  for (const y of [115, canvas.height - 115]) {
    drawRugRosette(context, centerX, y, 220, palette, Math.PI / 8);
    drawRugBoteh(context, centerX - 300, y, 135, palette.gold, -Math.PI / 2);
    drawRugBoteh(context, centerX + 300, y, 135, palette.terracotta, Math.PI / 2);
  }
  context.save();
  context.translate(centerX, centerY);
  context.beginPath();
  for (let point = 0; point <= 24; point += 1) {
    const angle = (point / 24) * Math.PI * 2 - Math.PI / 2;
    const radiusX = point % 2 ? 300 : 350;
    const radiusY = point % 2 ? 404 : 450;
    const x = Math.cos(angle) * radiusX;
    const y = Math.sin(angle) * radiusY;
    if (point === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.closePath();
  context.fillStyle = palette.madder;
  context.strokeStyle = palette.ink;
  context.lineWidth = 12;
  context.fill();
  context.stroke();
  context.beginPath();
  context.ellipse(0, 0, 245, 326, 0, 0, Math.PI * 2);
  context.fillStyle = palette.navy;
  context.strokeStyle = palette.gold;
  context.lineWidth = 10;
  context.fill();
  context.stroke();
  drawRugRosette(context, 0, 0, 182, palette, Math.PI / 8);
  drawRugRosette(context, 0, -480, 68, palette, 0);
  drawRugRosette(context, 0, 480, 68, palette, 0);
  context.restore();

  for (let side = 0; side < 4; side += 1) {
    context.save();
    context.translate(centerX, centerY);
    context.rotate((side * Math.PI) / 2);
    context.strokeStyle = palette.teal;
    context.lineWidth = 9;
    context.beginPath();
    context.moveTo(-790, 0);
    context.bezierCurveTo(-690, -105, -540, 95, -410, 0);
    context.bezierCurveTo(-340, -115, -250, -90, -180, 0);
    context.stroke();
    drawRugBoteh(context, -640, -24, 75, palette.terracotta, -0.5);
    drawRugBoteh(context, -420, 20, 66, palette.gold, 0.45);
    drawRugPalmette(context, -225, 0, 60, palette.teal, Math.PI / 2);
    context.restore();
  }

  context.globalAlpha = 0.045;
  context.strokeStyle = palette.ink;
  context.lineWidth = 1;
  for (let x = 1; x < canvas.width; x += 4) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x + 1, canvas.height);
    context.stroke();
  }
  for (let y = 1; y < canvas.height; y += 4) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(canvas.width, y + 1);
    context.stroke();
  }
  context.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
};
const createFringeTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create rug fringe.");
  context.strokeStyle = "#F3E6C8";
  context.lineWidth = 2.2;
  for (let x = 2; x < canvas.width; x += 5) {
    context.beginPath();
    context.moveTo(x, 0);
    context.bezierCurveTo(x + 4, 18, x - 4, 38, x + Math.sin(x) * 2, 64);
    context.strokeStyle = "rgba(58,36,24,0.32)";
    context.lineWidth = 3.2;
    context.stroke();
    context.beginPath();
    context.moveTo(x, 0);
    context.bezierCurveTo(x + 4, 18, x - 4, 38, x + Math.sin(x) * 2, 64);
    context.strokeStyle = "#FFF8EF";
    context.lineWidth = 2.2;
    context.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
};
const createRugGeometry = ({ width, depth, thickness, cornerRadius }) => {
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  const radius = cornerRadius;
  const shape = new THREE.Shape();
  shape.moveTo(-halfWidth + radius, -halfDepth);
  shape.lineTo(halfWidth - radius, -halfDepth);
  shape.quadraticCurveTo(halfWidth, -halfDepth, halfWidth, -halfDepth + radius);
  shape.lineTo(halfWidth, halfDepth - radius);
  shape.quadraticCurveTo(halfWidth, halfDepth, halfWidth - radius, halfDepth);
  shape.lineTo(-halfWidth + radius, halfDepth);
  shape.quadraticCurveTo(-halfWidth, halfDepth, -halfWidth, halfDepth - radius);
  shape.lineTo(-halfWidth, -halfDepth + radius);
  shape.quadraticCurveTo(-halfWidth, -halfDepth, -halfWidth + radius, -halfDepth);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 4,
  });
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let index = 0; index < position.count; index += 1) {
    uv.setXY(
      index,
      (position.getX(index) + halfWidth) / width,
      1 - (position.getY(index) + halfDepth) / depth,
    );
  }
  uv.needsUpdate = true;
  geometry.rotateX(-Math.PI / 2);
  geometry.computeVertexNormals();
  return geometry;
};
const createFringeGeometry = ({ width, depth }) => {
  const geometry = new THREE.BufferGeometry();
  const halfWidth = width / 2;
  const inner = depth / 2;
  const outer = inner + 0.14;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (const [z0, z1, flip] of [
    [inner, outer, false],
    [-outer, -inner, true],
  ]) {
    const base = positions.length / 3;
    positions.push(
      -halfWidth, 0, z0,
      halfWidth, 0, z0,
      halfWidth, 0, z1,
      -halfWidth, 0, z1,
    );
    uvs.push(0, 0, 1, 0, 1, flip ? 0 : 1, 0, flip ? 0 : 1);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
};
const Rug = () => {
  const { gl } = useThree();
  const surfaceRef = useRef(null);
  const [texture, setTexture] = useState(null);
  const rug = SCENE_CONFIG.workstation.rug;
  const field = rug.crimsonField ? rug.palette.madder : rug.palette.ivory;
  const geometry = useMemo(() => createRugGeometry(rug), [rug]);
  const fringeGeometry = useMemo(() => createFringeGeometry(rug), [rug]);
  const fringeTexture = useMemo(() => createFringeTexture(), []);

  useEffect(() => {
    let active = true;
    let createdTexture;
    const bake = () => {
      if (!active) return;
      createdTexture = createPersianRugTexture(rug.palette, field);
      createdTexture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      createdTexture.needsUpdate = true;
      const material = surfaceRef.current?.material;
      if (material) {
        material.map = createdTexture;
        material.color.set("#FFFFFF");
        material.needsUpdate = true;
      }
      setTexture(createdTexture);
    };
    const idleId = window.requestIdleCallback
      ? window.requestIdleCallback(bake, { timeout: 1600 })
      : window.setTimeout(bake, 150);
    return () => {
      active = false;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      createdTexture?.dispose();
    };
  }, [field, gl, rug.palette]);
  useEffect(
    () => () => {
      geometry.dispose();
      fringeGeometry.dispose();
      fringeTexture.dispose();
    },
    [fringeGeometry, fringeTexture, geometry],
  );

  return (
    <group name="persian-rug">
      <ToonMesh
        ref={surfaceRef}
        name="rug-surface"
        color={texture ? "#FFFFFF" : field}
        materialProps={texture ? { map: texture } : undefined}
        position={[0, SCENE_CONFIG.workstation.platform[1], rug.centerZ]}
      >
        <primitive object={geometry} attach="geometry" />
      </ToonMesh>
      <mesh
        name="rug-fringe"
        geometry={fringeGeometry}
        position={[0, rug.topY + 0.002, rug.centerZ]}
        renderOrder={1}
      >
        <meshBasicMaterial
          map={fringeTexture}
          transparent
          alphaTest={0.05}
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};
const createTodoTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create the TODO note texture.");
  context.fillStyle = "#FFF3A6";
  context.fillRect(0, 0, 128, 128);
  context.fillStyle = "#1A1A1A";
  context.font = "bold 28px 'Space Mono', monospace";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("TODO", 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
};
const createMugPrint = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create the mug print.");
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#1A1A1A";
  context.font = "bold 68px 'Space Mono', monospace";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("</>", 128, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
};
const createSteamTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create the mug steam texture.");
  context.strokeStyle = "rgba(255,253,247,0.92)";
  context.lineWidth = 9;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(64, 250);
  context.bezierCurveTo(14, 190, 110, 142, 57, 98);
  context.bezierCurveTo(18, 68, 96, 42, 62, 6);
  context.stroke();
  context.strokeStyle = "rgba(255,122,77,0.58)";
  context.lineWidth = 2;
  context.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
};
const Keyboard = ({ keyboardState, keyboardRef }) => {
  const baseRef = useRef(null);
  const capsRef = useRef(null);
  const lastPressedRef = useRef(-1);
  const lastDepressionRef = useRef(0);
  const scratch = useRef(new THREE.Object3D());
  const colors = useRef(new THREE.Color());
  const materials = useSceneMaterials();
  const baseGeometry = useMemo(
    () => new THREE.BoxGeometry(0.083, 0.055, 0.066),
    [],
  );
  const capGeometry = useMemo(
    () => new THREE.BoxGeometry(0.07, 0.045, 0.054),
    [],
  );
  const baseMaterial = useMemo(
    () =>
      new THREE.MeshToonMaterial({
        color: "#1A1A1A",
        gradientMap: materials?.gradientMap,
      }),
    [materials],
  );
  const capMaterial = useMemo(
    () =>
      new THREE.MeshToonMaterial({
        color: "#FFFDF7",
        gradientMap: materials?.gradientMap,
      }),
    [materials],
  );

  useEffect(
    () => () => {
      baseGeometry.dispose();
      capGeometry.dispose();
      baseMaterial.dispose();
      capMaterial.dispose();
    },
    [baseGeometry, baseMaterial, capGeometry, capMaterial],
  );

  useLayoutEffect(() => {
    const base = baseRef.current;
    const caps = capsRef.current;
    if (!base || !caps) return undefined;
    if (keyboardRef.current) {
      keyboardRef.current.userData.keyLayout = keyLayout;
    }
    for (let index = 0; index < keyCount; index += 1) {
      const key = keyLayout[index];
      scratch.current.position.set(key.x, 0.065, key.z);
      scratch.current.scale.set(key.scaleX, 1, 1);
      scratch.current.updateMatrix();
      base.setMatrixAt(index, scratch.current.matrix);
      scratch.current.position.y = 0.075;
      scratch.current.updateMatrix();
      caps.setMatrixAt(index, scratch.current.matrix);
      colors.current.set(
        index === 0 || index === 29 || index === 34
          ? "#FF9F5A"
          : "#FFFDF7",
      );
      caps.setColorAt(index, colors.current);
    }
    base.instanceMatrix.needsUpdate = true;
    caps.instanceMatrix.needsUpdate = true;
    if (caps.instanceColor) caps.instanceColor.needsUpdate = true;
    return undefined;
  }, [colors, keyboardRef, scratch]);

  const setCapHeight = (caps, index, height) => {
    const key = keyLayout[index];
    scratch.current.position.set(key.x, height, key.z);
    scratch.current.scale.set(key.scaleX, 1, 1);
    scratch.current.updateMatrix();
    caps.setMatrixAt(index, scratch.current.matrix);
  };

  useFrame(({ clock }) => {
    const caps = capsRef.current;
    if (!caps) return;
    const state = keyboardState.current;
    const elapsed = clock.elapsedTime - state.pressedAt;
    const depression =
      state.index >= 0 && elapsed >= 0 && elapsed < 0.11
        ? -Math.sin((elapsed / 0.11) * Math.PI) * 0.02
        : 0;
    let changed = false;
    if (lastPressedRef.current !== state.index) {
      if (lastPressedRef.current >= 0) {
        setCapHeight(caps, lastPressedRef.current, 0.075);
        changed = true;
      }
      lastPressedRef.current = state.index;
      lastDepressionRef.current = 0;
    }
    if (state.index >= 0 && depression !== lastDepressionRef.current) {
      setCapHeight(caps, state.index, 0.075 + depression);
      lastDepressionRef.current = depression;
      changed = true;
    }
    if (changed) caps.instanceMatrix.needsUpdate = true;
  });

  return (
    <group
      ref={keyboardRef}
      name="keyboard"
      position={[
        SCENE_CONFIG.workstation.keyboard.x,
        SCENE_CONFIG.workstation.keyboard.y,
        SCENE_CONFIG.workstation.keyboard.z,
      ]}
      rotation={[-0.025, 0, 0]}
    >
      <ToonMesh color="#1A1A1A" position={[0, 0.015, 0]}>
        <boxGeometry
          args={[
            SCENE_CONFIG.workstation.keyboard.width,
            0.09,
            SCENE_CONFIG.workstation.keyboard.depth,
          ]}
        />
      </ToonMesh>
      <instancedMesh ref={baseRef} args={[baseGeometry, baseMaterial, keyCount]} />
      <instancedMesh ref={capsRef} args={[capGeometry, capMaterial, keyCount]} />
    </group>
  );
};

const DeskGlow = ({ keyboardState }) => {
  const monitorGlows = useRef([]);
  const keyboardGlow = useRef(null);
  const lastOpacity = useRef(-1);

  useFrame(({ clock }) => {
    const age = clock.elapsedTime - keyboardState.current.pressedAt;
    const attack = age >= 0 && age < 0.22 ? Math.exp(-age * 12) : 0;
    const monitorOpacity = 0.025 + attack * 0.11;
    if (Math.abs(monitorOpacity - lastOpacity.current) < 0.0005) return;
    lastOpacity.current = monitorOpacity;
    for (const glow of monitorGlows.current) {
      if (glow?.material) glow.material.opacity = monitorOpacity;
    }
    if (keyboardGlow.current?.material) {
      keyboardGlow.current.material.opacity = 0.04 + attack * 0.24;
    }
  });

  return (
    <>
      {[-0.71, 0.71].map((x, index) => (
        <mesh
          key={x}
          ref={(node) => {
            monitorGlows.current[index] = node;
          }}
          position={[x, 1.887, -0.08]}
          rotation={[-Math.PI / 2, 0, 0]}
          renderOrder={1}
        >
          <planeGeometry args={[1.3, 0.58]} />
          <meshBasicMaterial
            color={index === 0 ? "#6FB8E0" : "#FF9F5A"}
            transparent
            opacity={0.025}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
      <mesh
        ref={keyboardGlow}
        position={[0, 1.89, SCENE_CONFIG.workstation.keyboard.z]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={1}
      >
        <planeGeometry args={[1.08, 0.4]} />
        <meshBasicMaterial
          color="#FF9F5A"
          transparent
          opacity={0.04}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </>
  );
};

const Steam = ({ velocity }) => {
  const groupRef = useRef(null);
  const puffs = useRef([]);
  const parentRotation = useMemo(() => new THREE.Quaternion(), []);
  const steamTexture = useMemo(() => createSteamTexture(), []);
  const puffPositions = useMemo(
    () => [
      [-0.06, 0, 0],
      [0.05, 0.12, 0],
      [-0.03, 0.24, 0],
      [0.06, 0.36, 0],
      [-0.02, 0.48, 0],
    ],
    [],
  );

  useFrame(({ clock, camera }) => {
    if (!groupRef.current || !groupRef.current.parent) return;
    groupRef.current.parent.getWorldQuaternion(parentRotation);
    groupRef.current.quaternion
      .copy(parentRotation)
      .invert()
      .multiply(camera.quaternion);
    const speed = 0.25 + Math.abs(velocity.current.value) * 0.85;
    for (let index = 0; index < puffs.current.length; index += 1) {
      const puff = puffs.current[index];
      if (!puff) continue;
      const phase = (clock.elapsedTime * speed + index / 5) % 1;
      puff.position.x = puffPositions[index][0];
      puff.position.y = puffPositions[index][1] + phase * 0.24;
      puff.scale.setScalar(0.46 + phase * 0.38);
      puff.material.opacity = 0.5 * (1 - phase);
    }
  });
  useEffect(() => () => steamTexture.dispose(), [steamTexture]);

  return (
    <group ref={groupRef} position={[0, 0.52, 0]}>
      {puffPositions.map((_, index) => (
        <mesh
          key={index}
          ref={(node) => {
            puffs.current[index] = node;
          }}
        >
          <planeGeometry args={[0.24, 0.44]} />
          <meshBasicMaterial
            map={steamTexture}
            transparent
            opacity={0.4}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
};

const Mug = ({ velocity, mugRef }) => {
  const printTexture = useMemo(() => createMugPrint(), []);
  useEffect(() => () => printTexture.dispose(), [printTexture]);

  return (
    <group
      ref={mugRef}
      name="mug"
      position={[
        SCENE_CONFIG.workstation.mug.x,
        SCENE_CONFIG.workstation.mug.y,
        SCENE_CONFIG.workstation.mug.z,
      ]}
    >
      <ToonMesh color="#6FB8E0" position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.19, 0.22, 0.48, 12]} />
      </ToonMesh>
      <ToonMesh color="#1A1A1A" position={[0, 0.49, 0]}>
        <cylinderGeometry args={[0.19, 0.19, 0.035, 12]} />
      </ToonMesh>
      <ToonMesh
        color="#6FB8E0"
        position={[0.24, 0.38, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <capsuleGeometry args={[0.055, 0.16, 4, 8]} />
      </ToonMesh>
      <ToonMesh color="#6FB8E0" position={[0.34, 0.24, 0]}>
        <capsuleGeometry args={[0.055, 0.18, 4, 8]} />
      </ToonMesh>
      <ToonMesh
        color="#6FB8E0"
        position={[0.24, 0.1, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <capsuleGeometry args={[0.055, 0.16, 4, 8]} />
      </ToonMesh>
      <ToonMesh
        color="#FFFFFF"
        materialProps={{
          map: printTexture,
          transparent: true,
          toneMapped: false,
        }}
        position={[0, 0.27, 0.205]}
      >
        <planeGeometry args={[0.27, 0.14]} />
      </ToonMesh>
      <Steam velocity={velocity} />
    </group>
  );
};

const RoundedPlatform = () => {
  const [diameter, thickness] = SCENE_CONFIG.workstation.platform;
  const radius = diameter / 2;
  const centerZ = SCENE_CONFIG.workstation.rug.centerZ;
  return (
    <group name="platform" position={[0, 0, centerZ]}>
      <ToonMesh color="#FF9F5A" position={[0, thickness * 0.36, 0]}>
        <cylinderGeometry args={[radius, radius, thickness * 0.72, 48]} />
      </ToonMesh>
      <ToonMesh color="#FF9F5A" position={[0, thickness * 0.77, 0]}>
        <cylinderGeometry args={[radius - 0.08, radius, thickness * 0.28, 48]} />
      </ToonMesh>
      <ToonMesh color="#FFF8EF" position={[0, thickness * 0.91, 0]}>
        <cylinderGeometry args={[radius - 0.08, radius - 0.08, thickness * 0.18, 48]} />
      </ToonMesh>
      <ToonMesh color="#1A1A1A" position={[0, thickness * 0.92, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius - 0.06, 0.018, 4, 48]} />
      </ToonMesh>
    </group>
  );
};

const Desk = ({
  keyboardRef,
  mouseRef,
  mugRef,
  shadowTexture,
  velocity,
  keyboardState,
}) => {
  const catTexture = useTextureUrl(catDoodle);
  const desk = SCENE_CONFIG.workstation.desk;
  const woodTexture = useMemo(() => createWoodTexture(), []);
  const todoTexture = useMemo(() => createTodoTexture(), []);
  const stitchGeometry = useMemo(() => new THREE.BoxGeometry(0.055, 0.008, 0.012), []);
  useEffect(
    () => () => {
      woodTexture.dispose();
      todoTexture.dispose();
      stitchGeometry.dispose();
    },
    [stitchGeometry, todoTexture, woodTexture],
  );
  return (
    <>
      <DeskGlow keyboardState={keyboardState} />
      <BlobShadow
        texture={shadowTexture}
        position={[-0.71, 1.884, -0.47]}
        size={[1, 0.52]}
        opacity={0.95}
      />
      <BlobShadow
        texture={shadowTexture}
        position={[0.71, 1.884, -0.47]}
        size={[1, 0.52]}
        opacity={0.95}
      />
      <BlobShadow
        texture={shadowTexture}
        position={[
          SCENE_CONFIG.workstation.mug.x,
          desk.topY + 0.095,
          SCENE_CONFIG.workstation.mug.z,
        ]}
        size={[0.52, 0.45]}
      />
      <RoundedPlatform />
      <Rug />

      <ToonMesh
        name="desk-top"
        color="#FFFFFF"
        materialProps={{ map: woodTexture }}
        position={[0, desk.topY, 0]}
      >
        <boxGeometry args={[desk.width, 0.18, desk.depth, 4, 1, 2]} />
      </ToonMesh>
      <ToonMesh color="#FF9F5A" position={[0, desk.topY - 0.035, desk.depth / 2 - 0.015]}>
        <boxGeometry args={[desk.width - 0.08, 0.06, 0.06]} />
      </ToonMesh>
      <ToonMesh color="#FF9F5A" position={[-1.62, 0.99, -0.02]}>
        <boxGeometry args={[0.14, desk.topY - SCENE_CONFIG.workstation.rug.topY - 0.09, 1.18]} />
      </ToonMesh>
      <ToonMesh color="#FFF8EF" position={[1.48, 0.99, 0.36]}>
        <boxGeometry args={[0.58, 1.48, 0.54]} />
      </ToonMesh>
      <ToonMesh color="#FF9F5A" position={[1.48, 1.47, 0.64]}>
        <boxGeometry args={[0.5, 0.025, 0.035]} />
      </ToonMesh>
      <ToonMesh color="#FFF8EF" position={[1.48, 0.62, 0.65]}>
        <boxGeometry args={[0.54, 0.68, 0.025]} />
      </ToonMesh>
      <ToonMesh color="#FFF8EF" position={[1.48, 1.36, 0.65]}>
        <boxGeometry args={[0.54, 0.68, 0.025]} />
      </ToonMesh>
      <ToonMesh color="#FF7A4D" position={[1.48, 0.62, 0.68]}>
        <sphereGeometry args={[0.035, 8, 6]} />
      </ToonMesh>
      <ToonMesh color="#FF7A4D" position={[1.48, 1.36, 0.68]}>
        <sphereGeometry args={[0.035, 8, 6]} />
      </ToonMesh>
      <ToonMesh name="pc-tower" color="#1A1A1A" position={[1.48, 0.99, -0.43]}>
        <boxGeometry args={[0.5, 1.48, 0.44]} />
      </ToonMesh>
      <ToonMesh color="#34343F" position={[1.48, 1.08, -0.665]}>
        <boxGeometry args={[0.42, 0.98, 0.025]} />
      </ToonMesh>
      <ToonMesh color="#FF7A4D" position={[1.48, 1.56, -0.683]}>
        <sphereGeometry args={[0.027, 8, 6]} />
      </ToonMesh>
      <ToonMesh color="#1A1A1A" position={[1.48, 1.22, -0.683]}>
        <boxGeometry args={[0.24, 0.025, 0.012]} />
      </ToonMesh>
      <ToonMesh color="#1A1A1A" position={[1.48, 1.16, -0.683]}>
        <boxGeometry args={[0.24, 0.025, 0.012]} />
      </ToonMesh>
      <ToonMesh color="#1A1A1A" position={[0, 1.68, -0.35]}>
        <boxGeometry args={[1.65, 0.07, 0.42]} />
      </ToonMesh>
      <ToonMesh color="#1A1A1A" position={[-0.3, 1.62, -0.48]} rotation={[0.5, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.7, 6]} />
      </ToonMesh>
      <ToonMesh color="#1A1A1A" position={[0.35, 1.63, -0.48]} rotation={[0.35, 0, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.65, 6]} />
      </ToonMesh>

      <ToonMesh name="deskmat" color="#1A1A1A" position={[0, desk.topY + 0.12, 0.22]}>
        <boxGeometry args={[2.4, 0.04, 0.84, 3, 1, 2]} />
      </ToonMesh>
      <ToonInstances
        geometry={stitchGeometry}
        items={deskmatStitches}
        color="#FF9F5A"
      />
      <ToonMesh color="#FFF8EF" position={[-1.5, desk.topY + 0.13, 0.34]} rotation={[0, 0, -0.025]}>
        <boxGeometry args={[0.34, 0.035, 0.42]} />
      </ToonMesh>
      <ToonMesh color="#FF7A4D" position={[-1.38, desk.topY + 0.15, 0.34]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.28, 6]} />
      </ToonMesh>
      <ToonMesh color="#FF7A4D" position={[-1.56, desk.topY + 0.19, -0.1]}>
        <cylinderGeometry args={[0.17, 0.19, 0.24, 10]} />
      </ToonMesh>
      <ToonMesh color="#FFF8EF" position={[-1.56, desk.topY + 0.37, -0.1]} scale={[0.22, 0.18, 0.12]}>
        <sphereGeometry args={[1, 10, 8]} />
      </ToonMesh>
      <ToonMesh color="#6FB8E0" position={[-1.66, desk.topY + 0.4, -0.08]} scale={[0.07, 0.16, 0.08]}>
        <sphereGeometry args={[1, 8, 6]} />
      </ToonMesh>
      <ToonMesh color="#6FB8E0" position={[-1.46, desk.topY + 0.42, -0.12]} scale={[0.07, 0.16, 0.08]}>
        <sphereGeometry args={[1, 8, 6]} />
      </ToonMesh>
      <ToonMesh color="#6FB8E0" position={[-1.55, desk.topY + 0.45, -0.16]} scale={[0.07, 0.15, 0.08]}>
        <sphereGeometry args={[1, 8, 6]} />
      </ToonMesh>
      <ToonMesh color="#FFF8EF" position={[-0.95, desk.topY + 0.19, 0.47]}>
        <sphereGeometry args={[0.1, 10, 7]} />
      </ToonMesh>
      <ToonMesh color="#FFF8EF" position={[-0.95, desk.topY + 0.31, 0.47]}>
        <sphereGeometry args={[0.08, 10, 7]} />
      </ToonMesh>
      <ToonMesh color="#FF9F5A" position={[-1.0, desk.topY + 0.36, 0.43]}>
        <coneGeometry args={[0.045, 0.12, 5]} />
      </ToonMesh>

      <ToonMesh color="#1A1A1A" position={[0, 1.9, 0.25]}>
        <boxGeometry args={[2.45, 0.045, 0.75]} />
      </ToonMesh>
      <ToonMesh color="#FF9F5A" position={[0, 1.928, 0.24]}>
        <boxGeometry args={[2.45, 0.012, 0.075]} />
      </ToonMesh>

      <Keyboard keyboardRef={keyboardRef} keyboardState={keyboardState} />
      <group
        ref={mouseRef}
        name="mouse"
        position={[
          SCENE_CONFIG.workstation.mouse.x,
          SCENE_CONFIG.workstation.mouse.y,
          SCENE_CONFIG.workstation.mouse.z,
        ]}
      >
        <ToonMesh color="#FFFDF7" scale={[0.12, 0.075, 0.18]}>
          <sphereGeometry args={[1, 8, 6]} />
        </ToonMesh>
        <ToonMesh color="#1A1A1A" position={[0, 0.065, -0.045]}>
          <boxGeometry args={[0.022, 0.018, 0.075]} />
        </ToonMesh>
        <ToonMesh color="#FF7A4D" position={[0, 0.07, 0.01]}>
          <boxGeometry args={[0.018, 0.025, 0.035]} />
        </ToonMesh>
      </group>
      <Mug mugRef={mugRef} velocity={velocity} />
      <ToonMesh
        color="#FF9F5A"
        position={[
          SCENE_CONFIG.workstation.mug.x,
          desk.topY + 0.11,
          SCENE_CONFIG.workstation.mug.z,
        ]}
      >
        <cylinderGeometry args={[0.26, 0.26, 0.04, 16]} />
      </ToonMesh>
      <ToonMesh
        color="#FFF8EF"
        position={[
          SCENE_CONFIG.workstation.mug.x,
          desk.topY + 0.135,
          SCENE_CONFIG.workstation.mug.z,
        ]}
      >
        <cylinderGeometry args={[0.23, 0.23, 0.012, 16]} />
      </ToonMesh>

      {catTexture && (
        <>
          <ToonMesh color="#FFFDF7" position={[-1.63, 1.92, -0.52]}>
            <boxGeometry args={[0.34, 0.42, 0.045]} />
          </ToonMesh>
          <ToonMesh
            color="#FFFDF7"
            materialProps={{
              map: catTexture,
              transparent: true,
              toneMapped: false,
            }}
            position={[-1.63, 1.92, -0.49]}
          >
            <planeGeometry args={[0.31, 0.39]} />
          </ToonMesh>
        </>
      )}

      <ToonMesh color="#FF7A4D" position={[1.6, 2.02, -0.43]}>
        <coneGeometry args={[0.14, 0.34, 7]} />
      </ToonMesh>
      <ToonMesh color="#FFF8EF" position={[1.6, 1.85, -0.43]}>
        <cylinderGeometry args={[0.17, 0.18, 0.08, 8]} />
      </ToonMesh>
      <ToonMesh
        color="#FF9F5A"
        position={[1.38, 2.04, -0.43]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.035, 0.035, 0.48, 8]} />
      </ToonMesh>
      <ToonMesh color="#FF7A4D" position={[1.18, 2.04, -0.43]}>
        <sphereGeometry args={[0.055, 8, 6]} />
      </ToonMesh>
      <mesh
        position={[1.15, desk.topY + 0.097, 0.08]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={1}
      >
        <planeGeometry args={[1.15, 0.86]} />
        <meshBasicMaterial
          color="#FF9F5A"
          transparent
          opacity={0.12}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <ToonMesh color="#FFF8EF" position={[-1.48, 2.0, -0.45]}>
        <boxGeometry args={[0.24, 0.17, 0.2]} />
      </ToonMesh>
      <ToonMesh color="#FFF8EF" position={[1.48, 2.0, -0.45]}>
        <boxGeometry args={[0.24, 0.17, 0.2]} />
      </ToonMesh>
      <ToonMesh
        color="#FFF3A6"
        materialProps={{ map: todoTexture, toneMapped: false }}
        position={[1.43, 2.25, -0.32]}
        rotation={[0, 0, -0.08]}
      >
        <boxGeometry args={[0.12, 0.12, 0.012]} />
      </ToonMesh>
      <ToonMesh color="#FF9F5A" position={[1.43, 2.43, -0.32]} rotation={[0, 0, 0.08]}>
        <boxGeometry args={[0.12, 0.12, 0.012]} />
      </ToonMesh>
      <ToonMesh color="#FFF8EF" position={[1.43, 2.61, -0.32]} rotation={[0, 0, -0.04]}>
        <boxGeometry args={[0.12, 0.12, 0.012]} />
      </ToonMesh>

      <ToonMesh color="#1A1A1A" position={[2.58, 0.31, 0.65]}>
        <boxGeometry args={[0.46, 0.08, 0.09]} />
      </ToonMesh>
      <ToonMesh color="#FF7A4D" position={[2.33, 0.31, 0.65]}>
        <cylinderGeometry args={[0.1, 0.1, 0.12, 7]} />
      </ToonMesh>
      <ToonMesh color="#FF7A4D" position={[2.83, 0.31, 0.65]}>
        <cylinderGeometry args={[0.1, 0.1, 0.12, 7]} />
      </ToonMesh>
    </>
  );
};

export const Workstation = ({
  assemblyRefs,
  interaction,
  keyboardState,
  keyboardRef,
  mouseRef,
  mugRef,
  codeOffset,
  contactProgress,
  pointer,
  projectId,
  screenRefs,
  section,
  swivelRef,
  typingState,
  velocity,
  workstationRef,
  ready,
}) => {
  const shadowTexture = useMemo(() => createShadowTexture(), []);
  useEffect(() => () => shadowTexture.dispose(), [shadowTexture]);

  return (
    <group
      ref={workstationRef}
      position={[0, 0, -SCENE_CONFIG.workstation.rug.centerZ]}
    >
      <BlobShadow
        texture={shadowTexture}
        position={[0, SCENE_CONFIG.workstation.platform[1] + 0.004, SCENE_CONFIG.workstation.rug.centerZ]}
        size={[6, 6]}
        opacity={0.9}
      />
      <group ref={assemblyRefs?.desk}>
        <Desk
          keyboardRef={keyboardRef}
          mouseRef={mouseRef}
          mugRef={mugRef}
          shadowTexture={shadowTexture}
          velocity={velocity}
          keyboardState={keyboardState}
        />
      </group>
      <group ref={assemblyRefs?.screens}>
        <Screens
          section={section}
          codeOffset={codeOffset}
          projectId={projectId}
          typingState={typingState}
          interaction={interaction}
          screenRefs={screenRefs}
        />
      </group>
      <group ref={assemblyRefs?.chair}>
        <Chair shadowTexture={shadowTexture} swivelRef={swivelRef}>
          <group ref={assemblyRefs?.developer}>
            <Developer
              position={[
                SCENE_CONFIG.workstation.developer.x,
                SCENE_CONFIG.workstation.developer.y,
                SCENE_CONFIG.workstation.developer.z,
              ]}
              ready={ready}
              typingState={typingState}
              keyboardState={keyboardState}
              keyboardRef={keyboardRef}
              interaction={interaction}
              velocity={velocity}
              mugRef={mugRef}
              mouseRef={mouseRef}
              pointer={pointer}
              contactProgress={contactProgress}
              projectId={projectId}
            />
          </group>
        </Chair>
      </group>
    </group>
  );
};
