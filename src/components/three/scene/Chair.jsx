import { useEffect, useMemo } from "react";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import * as THREE from "three";
import { SCENE_CONFIG } from "./sceneConfig";
import { BlobShadow, ToonInstances, ToonMesh } from "./SceneMaterials";

const spokeAngles = [0, 1, 2, 3, 4].map(
  (index) => (index * Math.PI * 2) / 5,
);
const wheelPositions = spokeAngles.map((angle) => [
  Math.cos(angle) * 0.95,
  0.17,
  Math.sin(angle) * 0.95,
]);
const spokeInstances = spokeAngles.map((angle) => ({
  position: [Math.cos(angle) * 0.475, 0.2, Math.sin(angle) * 0.475],
  rotation: [0, -angle, 0],
}));
const wheelInstances = wheelPositions.map(([x, y, z]) => ({
  position: [x, y, z],
  rotation: [Math.PI / 2, 0, 0],
}));
const hubInstances = wheelPositions.map(([x, y, z]) => ({
  position: [x, y + 0.02, z + 0.08],
}));

const RoundedBox = ({ width, height, depth, radius }) => {
  const geometry = useMemo(
    () => new RoundedBoxGeometry(width, height, depth, 3, radius),
    [depth, height, radius, width],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <primitive object={geometry} attach="geometry" dispose={null} />;
};

const ChairBase = () => {
  const spokeGeometry = useMemo(
    () => new THREE.BoxGeometry(0.95, 0.09, 0.12),
    [],
  );
  const wheelGeometry = useMemo(
    () => new THREE.CylinderGeometry(0.1, 0.1, 0.14, 8),
    [],
  );
  const hubGeometry = useMemo(
    () => new THREE.CylinderGeometry(0.035, 0.035, 0.04, 6),
    [],
  );
  useEffect(
    () => () => {
      spokeGeometry.dispose();
      wheelGeometry.dispose();
      hubGeometry.dispose();
    },
    [hubGeometry, spokeGeometry, wheelGeometry],
  );

  return (
    <group
      position={[
        SCENE_CONFIG.workstation.chair.x,
        SCENE_CONFIG.workstation.chair.y,
        SCENE_CONFIG.workstation.chair.z,
      ]}
    >
      <ToonMesh name="chair-gas-lift" color="#1A1A1A" position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.1, 0.14, 0.42, 8]} />
      </ToonMesh>
      <ToonInstances
        geometry={spokeGeometry}
        items={spokeInstances}
        color="#1A1A1A"
      />
      <ToonInstances
        geometry={wheelGeometry}
        items={wheelInstances}
        color="#1A1A1A"
      />
      <ToonInstances
        geometry={hubGeometry}
        items={hubInstances}
        color="#1A1A1A"
      />
    </group>
  );
};

const ChairSwivel = ({ children, swivelRef, shadowTexture }) => (
  <group
    ref={swivelRef}
    position={[
      SCENE_CONFIG.workstation.chair.x,
      SCENE_CONFIG.workstation.chair.y,
      SCENE_CONFIG.workstation.chair.z,
    ]}
  >
    <BlobShadow
      texture={shadowTexture}
      position={[0, SCENE_CONFIG.rig.floorY + 0.006, 0]}
      size={[1.65, 1.45]}
      opacity={0.9}
    />
    <ToonMesh name="chair-seat-post" color="#1A1A1A" position={[0, 0.86, 0]}>
      <cylinderGeometry args={[0.16, 0.16, 0.24, 8]} />
    </ToonMesh>
    <ToonMesh
      name="chair-seat"
      color="#6FB8E0"
      position={[0, SCENE_CONFIG.workstation.chair.seatY, 0]}
    >
      <RoundedBox width={1.2} height={0.2} depth={0.9} radius={0.08} />
    </ToonMesh>
    <ToonMesh
      name="chair-backrest"
      color="#6FB8E0"
      position={[0, 1.68, 0.48]}
      rotation={[-0.08, 0, 0]}
    >
      <RoundedBox width={1.36} height={1.35} depth={0.22} radius={0.1} />
    </ToonMesh>
    <ToonMesh name="chair-headrest" color="#6FB8E0" position={[0, 2.55, 0.4]}>
      <RoundedBox width={0.66} height={0.32} depth={0.24} radius={0.1} />
    </ToonMesh>
    <ToonMesh
      name="chair-headrest-piping"
      color="#FFF8EF"
      position={[0, 2.55, 0.4]}
    >
      <torusGeometry args={[0.29, 0.012, 5, 24]} />
    </ToonMesh>
    <ToonMesh name="chair-arm-post" color="#1A1A1A" position={[-0.82, 1.22, 0.12]}>
      <boxGeometry args={[0.1, 0.34, 0.12]} />
    </ToonMesh>
    <ToonMesh name="chair-arm-post" color="#1A1A1A" position={[0.82, 1.22, 0.12]}>
      <boxGeometry args={[0.1, 0.34, 0.12]} />
    </ToonMesh>
    <ToonMesh
      color="#1A1A1A"
      name="chair-armrest"
      position={[-0.86, SCENE_CONFIG.rig.developer.armrestTopY - 0.05, 0.08]}
    >
      <RoundedBox width={0.34} height={0.1} depth={0.56} radius={0.045} />
    </ToonMesh>
    <ToonMesh
      color="#1A1A1A"
      name="chair-armrest"
      position={[0.86, SCENE_CONFIG.rig.developer.armrestTopY - 0.05, 0.08]}
    >
      <RoundedBox width={0.34} height={0.1} depth={0.56} radius={0.045} />
    </ToonMesh>
    {children}
  </group>
);

export const Chair = ({ children, swivelRef, shadowTexture }) => (
  <>
    <ChairBase />
    <ChairSwivel swivelRef={swivelRef} shadowTexture={shadowTexture}>
      {children}
    </ChairSwivel>
  </>
);
