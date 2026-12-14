import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { SCENE_CONFIG } from "./sceneConfig";
import { InkContext, useSceneMaterials } from "./SceneMaterialsContext";

const createGradientMap = () => {
  const data = new Uint8Array([114, 67, 57, 255, 255, 253, 247, 255]);
  const texture = new THREE.DataTexture(data, 2, 1, THREE.RGBAFormat);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
};

const createOutlineMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uThickness: { value: SCENE_CONFIG.doodle.outlinePixels },
      uWobble: { value: SCENE_CONFIG.doodle.wobbleAmplitude },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uInk: { value: new THREE.Color("#1A1A1A") },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uThickness;
      uniform float uWobble;
      uniform vec2 uResolution;
      void main() {
        float noise = sin(
          position.x * 17.0 + position.y * 13.0 + position.z * 11.0 + uTime
        ) * uWobble;
        vec3 jittered = position + normal * noise;
        vec4 localPosition = vec4(jittered, 1.0);
        vec3 localNormal = normal;
        #ifdef USE_INSTANCING
          localPosition = instanceMatrix * localPosition;
          localNormal = mat3(instanceMatrix) * localNormal;
        #endif
        vec4 viewPosition = modelViewMatrix * localPosition;
        vec3 viewNormal = normalize(normalMatrix * localNormal);
        vec4 clipPosition = projectionMatrix * viewPosition;
        vec4 clipNormal = projectionMatrix * vec4(viewNormal, 0.0);
        vec2 pixelNormal = clipNormal.xy * uResolution;
        float pixelNormalLength = length(pixelNormal);
        if (pixelNormalLength > 0.0001) {
          vec2 pixelDirection = pixelNormal / pixelNormalLength;
          clipPosition.xy +=
            (pixelDirection / uResolution) * 2.0 * uThickness * clipPosition.w;
        }
        gl_Position = clipPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uInk;
      void main() {
        gl_FragColor = vec4(uInk, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: true,
  });

export const SceneMaterials = ({ children }) => {
  const lastBoilStep = useRef(-1);
  const outlineMaterialRef = useRef(null);
  const { size } = useThree();
  const materials = useMemo(
    () => ({
      gradientMap: createGradientMap(),
      outlineMaterial: createOutlineMaterial(),
    }),
    [],
  );

  useEffect(() => {
    outlineMaterialRef.current = materials.outlineMaterial;
    return () => {
      outlineMaterialRef.current = null;
      materials.gradientMap.dispose();
      materials.outlineMaterial.dispose();
    };
  }, [materials]);

  useEffect(() => {
    materials.outlineMaterial.uniforms.uResolution.value.set(
      size.width,
      size.height,
    );
  }, [materials, size.height, size.width]);

  useFrame(({ clock }) => {
    const frequency = SCENE_CONFIG.doodle.wobbleHz;
    const step = Math.floor(clock.elapsedTime * frequency) / frequency;
    if (step === lastBoilStep.current) return;
    lastBoilStep.current = step;
    if (outlineMaterialRef.current) {
      outlineMaterialRef.current.uniforms.uTime.value = step;
    }
  });

  return (
    <InkContext.Provider value={materials}>{children}</InkContext.Provider>
  );
};

export const ToonMesh = forwardRef(
  ({ children, color = "#FFF8EF", materialProps = {}, ...props }, ref) => {
    const materials = useSceneMaterials();
    const meshRef = useRef(null);
    const setMeshRef = useCallback(
      (node) => {
        meshRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    useLayoutEffect(() => {
      const mesh = meshRef.current;
      if (!mesh?.geometry || !materials) return undefined;

      const outlineSource = mesh.geometry.clone();
      outlineSource.deleteAttribute("normal");
      outlineSource.deleteAttribute("uv");
      const outlineGeometry = mergeVertices(outlineSource, 1e-4);
      outlineGeometry.computeVertexNormals();
      const outline = new THREE.Mesh(
        outlineGeometry,
        materials.outlineMaterial,
      );
      outline.frustumCulled = false;
      mesh.add(outline);

      return () => {
        mesh.remove(outline);
        outlineGeometry.dispose();
      };
    }, [materials]);

    return (
      <mesh ref={setMeshRef} {...props}>
        {children}
        <meshToonMaterial
          color={color}
          gradientMap={materials?.gradientMap}
          {...materialProps}
        />
      </mesh>
    );
  },
);

export const ToonInstances = ({
  color = "#FFF8EF",
  geometry,
  items,
}) => {
  const materials = useSceneMaterials();
  const meshRef = useRef(null);
  const outlineRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    const outline = outlineRef.current;
    if (!mesh || !outline) return undefined;
    items.forEach((item, index) => {
      dummy.position.set(...item.position);
      dummy.rotation.set(...(item.rotation ?? [0, 0, 0]));
      dummy.scale.set(...(item.scale ?? [1, 1, 1]));
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      outline.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    outline.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    outline.frustumCulled = false;
    return undefined;
  }, [dummy, items]);

  return (
    <group>
      <instancedMesh ref={meshRef} args={[geometry, null, items.length]}>
        <meshToonMaterial color={color} gradientMap={materials?.gradientMap} />
      </instancedMesh>
      <instancedMesh
        ref={outlineRef}
        args={[geometry, materials?.outlineMaterial, items.length]}
      />
    </group>
  );
};

export const BlobShadow = ({
  position,
  size = [1, 0.65],
  texture,
  opacity = 1,
}) => (
  <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-1}>
    <planeGeometry args={size} />
    <meshBasicMaterial
      color="#84503A"
      map={texture}
      transparent
      opacity={opacity}
      depthWrite={false}
      toneMapped={false}
    />
  </mesh>
);
