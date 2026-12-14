/* eslint-disable react-hooks/immutability */
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { SCENE_CONFIG } from "./sceneConfig";
import { ToonMesh } from "./SceneMaterials";

const keyCharacters = "abcdefghijklmnopqrstuvwxyz(){};.,+-*/";
const randomBetween = (minimum, maximum) =>
  minimum + Math.random() * (maximum - minimum);
const CHARACTER = SCENE_CONFIG.CHARACTER;

let faceAtlasTexture;

const createFaceAtlas = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create the developer face atlas.");

  const drawEye = (x, y, closed = false, happy = false) => {
    context.strokeStyle = "#1A1A1A";
    context.lineWidth = 10;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    if (closed) {
      context.moveTo(x - 22, y);
      context.quadraticCurveTo(x, y + 12, x + 22, y);
      context.stroke();
      return;
    }
    if (happy) {
      context.moveTo(x - 22, y + 5);
      context.quadraticCurveTo(x, y - 18, x + 22, y + 5);
      context.stroke();
      return;
    }
    context.fillStyle = "#1A1A1A";
    context.arc(x, y, 23, 0, Math.PI * 2);
    context.fill();
  };

  const drawCell = (index, type) => {
    const column = index % 3;
    const row = Math.floor(index / 3);
    context.save();
    context.translate(column * 256, row * 256);
    context.scale(0.5, 0.5);

    const closed = type === "blink" || type === "sip";
    const happy = type === "happy";
    drawEye(174, 218, closed, happy);
    drawEye(338, 218, closed, happy);

    context.strokeStyle = "#1A1A1A";
    context.lineWidth = 8;
    context.lineCap = "round";
    context.beginPath();
    if (type === "focused") {
      context.moveTo(146, 160);
      context.lineTo(197, 170);
      context.moveTo(315, 170);
      context.lineTo(366, 160);
    } else if (type === "ooh") {
      context.moveTo(146, 164);
      context.quadraticCurveTo(173, 143, 198, 160);
      context.moveTo(314, 160);
      context.quadraticCurveTo(339, 143, 366, 164);
    }
    if (type === "focused" || type === "ooh") context.stroke();

    context.strokeStyle = "#1A1A1A";
    context.lineWidth = 7;
    context.beginPath();
    context.moveTo(250, 257);
    context.quadraticCurveTo(239, 281, 259, 287);
    context.stroke();

    context.strokeStyle = "#1A1A1A";
    context.lineWidth = 9;
    context.lineCap = "round";
    context.beginPath();
    if (type === "happy") {
      context.moveTo(218, 350);
      context.quadraticCurveTo(256, 394, 294, 350);
      context.quadraticCurveTo(256, 427, 218, 350);
    } else if (type === "ooh") {
      context.ellipse(256, 370, 16, 20, 0, 0, Math.PI * 2);
    } else if (type === "focused") {
      context.moveTo(232, 372);
      context.lineTo(280, 372);
    } else if (type === "sip") {
      context.moveTo(241, 371);
      context.quadraticCurveTo(256, 382, 271, 371);
    } else {
      context.moveTo(220, 355);
      context.quadraticCurveTo(256, 386, 292, 355);
    }
    context.stroke();
    if (type === "smile") {
      context.lineWidth = 5;
      context.beginPath();
      context.moveTo(300, 361);
      context.lineTo(314, 353);
      context.stroke();
    }
    context.restore();
  };

  ["smile", "blink", "focused", "happy", "ooh", "sip"].forEach(
    (type, index) => drawCell(index, type),
  );
  faceAtlasTexture = new THREE.CanvasTexture(canvas);
  faceAtlasTexture.colorSpace = THREE.SRGBColorSpace;
  faceAtlasTexture.repeat.set(1 / 3, 1 / 2);
  faceAtlasTexture.offset.set(0, 0.5);
  faceAtlasTexture.needsUpdate = true;
  return faceAtlasTexture;
};

const getFaceAtlas = () => faceAtlasTexture ?? createFaceAtlas();

const createBackPrint = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 144;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create the developer back print.");
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#FFF8EF";
  context.font = "bold 104px Caveat, cursive";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("Sa.", 128, 72);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
};

const createTrouserTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create the trouser pattern.");
  context.fillStyle = "#FF7A4D";
  context.fillRect(0, 0, canvas.width, canvas.height);
  let seed = 89431;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const drawTriangle = (x, y, size, angle) => {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.beginPath();
    context.moveTo(-size * 0.52, size * 0.42);
    context.lineTo(-size * 0.1, -size * 0.53);
    context.lineTo(size * 0.55, size * 0.33);
    context.closePath();
    context.fillStyle = "rgba(26,26,26,0.14)";
    context.fill();
    context.strokeStyle = "#1A1A1A";
    context.lineWidth = 3 + random() * 2;
    context.lineJoin = "round";
    context.stroke();
    context.restore();
  };
  for (let index = 0; index < 170; index += 1) {
    const x = random() * canvas.width;
    const y = random() * canvas.height;
    const size = 14 + random() * 20;
    const angle = random() * Math.PI * 2;
    for (const offsetX of [-512, 0, 512]) {
      for (const offsetY of [-512, 0, 512]) {
        drawTriangle(x + offsetX, y + offsetY, size, angle);
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.needsUpdate = true;
  return texture;
};

const createHairSquiggleTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create the hair squiggle.");
  context.strokeStyle = "#FFF8EF";
  context.lineWidth = 12;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.beginPath();
  context.moveTo(58, 46);
  context.bezierCurveTo(28, 67, 87, 88, 54, 112);
  context.bezierCurveTo(24, 134, 87, 151, 58, 177);
  context.bezierCurveTo(40, 193, 72, 207, 54, 222);
  context.stroke();
  context.strokeStyle = "#34343F";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(157, 36);
  context.bezierCurveTo(178, 45, 202, 44, 224, 34);
  context.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
};

const createBackCapTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create the hair fade texture.");
  context.fillStyle = "#1A1A1A";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = "#3A3A44";
  context.lineWidth = 8;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(0, 205);
  context.quadraticCurveTo(128, 198, 256, 205);
  context.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
};

const createSideburnGeometry = () => {
  const left = new THREE.ConeGeometry(0.055, 0.18, 4, 1);
  const right = new THREE.ConeGeometry(0.055, 0.18, 4, 1);
  left.rotateZ(Math.PI);
  left.translate(-0.285, -0.035, -0.225);
  right.rotateZ(Math.PI);
  right.translate(0.285, -0.035, -0.225);
  const geometry = mergeGeometries([left, right]);
  left.dispose();
  right.dispose();
  if (!geometry) throw new Error("Unable to create the hair sideburns.");
  return geometry;
};

const updateSegment = (mesh, start, end, scratch) => {
  scratch.direction.subVectors(end, start);
  const length = scratch.direction.length();
  if (length === 0) return;
  mesh.position.addVectors(start, end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(
    scratch.up,
    scratch.direction.multiplyScalar(1 / length),
  );
  mesh.scale.y = length;
};

const solveLimb = (
  upper,
  lower,
  hand,
  start,
  target,
  upperLength,
  lowerLength,
  poleVector,
  scratch,
) => {
  scratch.direction.subVectors(target, start);
  const rawDistance = scratch.direction.length();
  if (rawDistance < 0.0001) {
    scratch.direction.set(0, 0, -1);
  } else {
    scratch.direction.multiplyScalar(1 / rawDistance);
  }
  const distance = THREE.MathUtils.clamp(
    rawDistance,
    Math.abs(upperLength - lowerLength) + 0.03,
    upperLength + lowerLength - 0.03,
  );
  scratch.effectiveTarget
    .copy(start)
    .addScaledVector(scratch.direction, distance);
  scratch.perpendicular
    .copy(poleVector)
    .addScaledVector(scratch.direction, -poleVector.dot(scratch.direction));
  if (scratch.perpendicular.lengthSq() < 0.001) {
    scratch.perpendicular.crossVectors(
      scratch.direction,
      scratch.direction.y > 0.9 ? scratch.fallbackForward : scratch.fallbackUp,
    );
  }
  scratch.perpendicular.normalize();
  const along = THREE.MathUtils.clamp(
    (upperLength * upperLength + distance * distance - lowerLength * lowerLength) /
      (2 * upperLength * distance),
    -1,
    1,
  );
  const side =
    Math.sqrt(Math.max(0, 1 - along * along));
  scratch.elbow
    .copy(start)
    .addScaledVector(scratch.direction, along * upperLength)
    .addScaledVector(scratch.perpendicular, side * upperLength);
  updateSegment(upper, start, scratch.elbow, scratch);
  updateSegment(lower, scratch.elbow, scratch.effectiveTarget, scratch);
  if (hand) hand.position.copy(scratch.effectiveTarget);
};

const setAnchorTarget = (object, root, x, y, z, output, scratch) => {
  if (!object || !root) return;
  scratch.anchor.set(x, y, z);
  object.localToWorld(scratch.anchor);
  output.copy(root.worldToLocal(scratch.anchor));
};

const restoreCarriedMug = (state, mug) => {
  if (!state.mugCarried || !mug || !state.mugDeskParent) return;
  state.mugDeskParent.attach(mug);
  mug.position.set(
    SCENE_CONFIG.workstation.mug.x,
    SCENE_CONFIG.workstation.mug.y,
    SCENE_CONFIG.workstation.mug.z,
  );
  mug.rotation.set(0, 0, 0);
  mug.scale.set(1, 1, 1);
  mug.updateMatrix();
  state.mugCarried = false;
  state.mugDeskParent = null;
};

export const Developer = ({
  contactProgress,
  interaction,
  keyboardRef,
  keyboardState,
  mugRef,
  mouseRef,
  pointer,
  position,
  projectId,
  ready,
  typingState,
  velocity,
}) => {
  const headRef = useRef(null);
  const torsoRef = useRef(null);
  const rootRef = useRef(null);
  const leftUpperRef = useRef(null);
  const leftForearmRef = useRef(null);
  const rightUpperRef = useRef(null);
  const rightForearmRef = useRef(null);
  const leftHandRef = useRef(null);
  const rightHandRef = useRef(null);
  const leftThighRef = useRef(null);
  const rightThighRef = useRef(null);
  const leftShinRef = useRef(null);
  const rightShinRef = useRef(null);
  const leftElbowRef = useRef(null);
  const rightElbowRef = useRef(null);
  const leftKneeRef = useRef(null);
  const rightKneeRef = useRef(null);
  const leftFootRef = useRef(null);
  const rightFootRef = useRef(null);
  const leftFingerRef = useRef(null);
  const rightFingerRef = useRef(null);
  const faceExpressionRef = useRef(-1);
  const blinkState = useRef({ nextAt: 0, until: 0 });
  const rig = SCENE_CONFIG.rig.developer;
  const faceAtlas = useMemo(() => getFaceAtlas(), []);
  const faceGeometry = useMemo(() => {
    const horizontalLimit = THREE.MathUtils.degToRad(55);
    const verticalLimit = THREE.MathUtils.degToRad(40);
    return new THREE.SphereGeometry(
      1.006,
      40,
      28,
      Math.PI * 1.5 - horizontalLimit,
      horizontalLimit * 2,
      Math.PI / 2 - verticalLimit,
      verticalLimit * 2,
    );
  }, []);
  const backPrint = useMemo(() => createBackPrint(), []);
  const trousersTexture = useMemo(() => createTrouserTexture(), []);
  const hairSquiggleTexture = useMemo(() => createHairSquiggleTexture(), []);
  const backCapTexture = useMemo(() => createBackCapTexture(), []);
  const hairDimensions = useMemo(() => {
    const hairlineY = rig.headHeight * 0.18;
    const halfHeight = rig.headHeight / 2;
    const crossSection = Math.sqrt(1 - (hairlineY / halfHeight) ** 2);
    return {
      hairlineY,
      hairHeight: rig.headHeight * 0.75,
      halfWidth: (rig.headWidth / 2) * crossSection * 1.03,
      halfDepth: (rig.headDepth / 2) * crossSection * 1.02,
      skullHalfWidthAtHairline: (rig.headWidth / 2) * crossSection,
    };
  }, [rig.headDepth, rig.headHeight, rig.headWidth]);
  const hairLoafGeometry = useMemo(() => {
    const points = [
      [0, 0],
      [1, 0],
      [1, 0.18],
      [0.98, 0.42],
      [0.9, 0.62],
      [0.75, 0.79],
      [0.52, 0.91],
      [0.27, 0.98],
      [0, 1],
    ].map(([radius, y]) => new THREE.Vector2(radius, y));
    const profile = new THREE.SplineCurve(points).getPoints(48);
    const geometry = new THREE.LatheGeometry(profile, 48);
    const position = geometry.attributes.position;
    const H = rig.headHeight;
    const height = hairDimensions.hairHeight;
    const smoothstep = (value) => value * value * (3 - 2 * value);
    for (let index = 0; index < position.count; index += 1) {
      const y = position.getY(index);
      if (y < 0 || y > 0.32) continue;
      const x = position.getX(index);
      const z = position.getZ(index);
      const angle = Math.atan2(x, z);
      const frontArc = Math.max(0, -Math.cos(angle)) * 0.03 * H;
      const templeDrop = Math.abs(Math.sin(angle)) * 0.1 * H;
      const blend = y <= 0.18
        ? 1 - 0.35 * (y / 0.18)
        : 0.65 * (1 - smoothstep((y - 0.18) / 0.14));
      position.setY(index, y + ((frontArc - templeDrop) * blend) / height);
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
    return geometry;
  }, [hairDimensions.hairHeight, rig.headHeight]);
  const backCapGeometry = useMemo(
    () => new THREE.SphereGeometry(1.02, 48, 32, 0, Math.PI, 0.28, 2.3),
    [],
  );
  const sideburnGeometry = useMemo(() => createSideburnGeometry(), []);
  const torsoProfile = useMemo(
    () => {
      const { shoulderWidth, torsoHeight, waistWidth } = SCENE_CONFIG.rig.developer;
      return [
        new THREE.Vector2(0, -torsoHeight / 2),
        new THREE.Vector2(waistWidth * 0.43, -torsoHeight / 2),
        new THREE.Vector2(waistWidth / 2, -torsoHeight * 0.34),
        new THREE.Vector2(shoulderWidth * 0.42, 0),
        new THREE.Vector2(shoulderWidth * 0.46, torsoHeight * 0.31),
        new THREE.Vector2(shoulderWidth / 2, torsoHeight / 2),
        new THREE.Vector2(0, torsoHeight / 2),
      ];
    },
    [],
  );
  const scratch = useMemo(
    () => ({
      direction: new THREE.Vector3(),
      perpendicular: new THREE.Vector3(),
      elbow: new THREE.Vector3(),
      fallbackForward: new THREE.Vector3(0, 0, -1),
      fallbackUp: new THREE.Vector3(0, 1, 0),
      up: new THREE.Vector3(0, 1, 0),
      leftShoulder: new THREE.Vector3(-0.36, 0.7, -0.04),
      rightShoulder: new THREE.Vector3(0.36, 0.7, -0.04),
      leftHip: new THREE.Vector3(),
      rightHip: new THREE.Vector3(),
      leftTarget: new THREE.Vector3(),
      rightTarget: new THREE.Vector3(),
      leftAnkle: new THREE.Vector3(),
      rightAnkle: new THREE.Vector3(),
      leftGoal: new THREE.Vector3(),
      rightGoal: new THREE.Vector3(),
      anchor: new THREE.Vector3(),
      leftPole: new THREE.Vector3(-1, 0, SCENE_CONFIG.rig.developer.armPoleZ),
      rightPole: new THREE.Vector3(1, 0, SCENE_CONFIG.rig.developer.armPoleZ),
      legPole: new THREE.Vector3(0, 0.52, -0.85),
      effectiveTarget: new THREE.Vector3(),
    }),
    [],
  );
  useEffect(() => {
    const state = interaction.current;
    const mug = mugRef.current;
    return () => restoreCarriedMug(state, mug);
  }, [interaction, mugRef]);

  useEffect(
    () => () => {
      backPrint.dispose();
      trousersTexture.dispose();
      hairSquiggleTexture.dispose();
      backCapTexture.dispose();
      hairLoafGeometry.dispose();
      backCapGeometry.dispose();
      sideburnGeometry.dispose();
    },
    [
      backPrint,
      backCapGeometry,
      backCapTexture,
      hairSquiggleTexture,
      hairLoafGeometry,
      sideburnGeometry,
      trousersTexture,
    ],
  );
  useEffect(() => () => faceGeometry.dispose(), [faceGeometry]);

  useEffect(() => {
    const state = interaction.current;
    state.debugSegments = [
      leftUpperRef.current,
      leftForearmRef.current,
      rightUpperRef.current,
      rightForearmRef.current,
      leftThighRef.current,
      leftShinRef.current,
      rightThighRef.current,
      rightShinRef.current,
    ];
    return () => {
      state.debugSegments = null;
    };
  }, [interaction]);

  useFrame(({ clock }, delta) => {
    if (
      !ready ||
      !rootRef.current ||
      !torsoRef.current ||
      !keyboardRef.current ||
      !leftUpperRef.current ||
      !rightUpperRef.current
    ) {
      return;
    }
    const frameDelta = Math.min(delta, 0.05);
    const now = clock.elapsedTime;
    const root = rootRef.current;
    root.updateWorldMatrix(true, true);
    const state = interaction.current;
    const keyboard = keyboardState.current;
    const blink = blinkState.current;
    if (!blink.nextAt) blink.nextAt = now + randomBetween(3, 5);
    if (now >= blink.nextAt) {
      blink.until = now + 0.14;
      blink.nextAt = now + randomBetween(3, 5);
    }
    const expression = projectId
      ? 4
      : state.mode === "wave"
        ? 3
        : state.mode === "sip"
          ? 5
          : state.mode === "typing"
            ? 2
            : 0;
    const visibleExpression = now < blink.until ? 1 : expression;
    if (faceExpressionRef.current !== visibleExpression) {
      const column = visibleExpression % 3;
      const row = Math.floor(visibleExpression / 3);
      faceAtlas.offset.set(column / 3, 1 - (row + 1) / 2);
      faceExpressionRef.current = visibleExpression;
    }
    const contactValue = contactProgress.current.value;
    const contact =
      contactValue > (state.mode === "wave" ? 0.25 : 0.75);

    if (!state.nextMouseAt) {
      state.nextMouseAt =
        now +
        randomBetween(
          SCENE_CONFIG.typing.mouseDelayMinimum,
          SCENE_CONFIG.typing.mouseDelayMaximum,
        );
    }
    if (!state.nextSipAt) {
      state.nextSipAt =
        now +
        randomBetween(
          SCENE_CONFIG.typing.sipDelayMinimum,
          SCENE_CONFIG.typing.sipDelayMaximum,
        );
    }
    if (state.lastSipAt === undefined) state.lastSipAt = -1000;

    if (contact && state.mode !== "wave") {
      restoreCarriedMug(state, mugRef.current);
      state.mode = "wave";
      state.screenVersion += 1;
    } else if (!contact && state.mode === "wave") {
      state.mode = "typing";
      state.nextMouseAt = now + randomBetween(4, 7);
      state.screenVersion += 1;
    }

    if (!contact) {
      if (state.mode === "mouse" && now >= state.modeUntil) {
        state.mode = "typing";
        state.nextMouseAt =
          now +
          randomBetween(
            SCENE_CONFIG.typing.mouseDelayMinimum,
            SCENE_CONFIG.typing.mouseDelayMaximum,
          );
        state.screenVersion += 1;
      } else if (state.mode === "sip" && now >= state.modeUntil) {
        state.mode = "typing";
        state.nextSipAt =
          now +
          randomBetween(
            SCENE_CONFIG.typing.sipDelayMinimum,
            SCENE_CONFIG.typing.sipDelayMaximum,
          );
      } else if (
        state.mode === "typing" &&
        now >= state.nextSipAt &&
        now - state.lastSipAt > 3
      ) {
        state.mode = "sip";
        state.modeStartedAt = now;
        state.modeUntil = now + SCENE_CONFIG.typing.sipDuration;
        state.lastSipAt = now;
      } else if (state.mode === "typing" && now >= state.nextMouseAt) {
        state.mode = "mouse";
        state.modeUntil = now + SCENE_CONFIG.typing.mouseDuration;
        state.screenVersion += 1;
      }

      if (state.mode === "typing" && now >= keyboard.nextStrokeAt) {
        const keysPerSecond = randomBetween(
          SCENE_CONFIG.typing.minimumKeysPerSecond,
          SCENE_CONFIG.typing.maximumKeysPerSecond,
        );
        const speed =
          keysPerSecond *
          (1 +
            Math.min(Math.abs(velocity.current.value), 1) *
              SCENE_CONFIG.typing.scrollSpeedBoost);
        const pause = Math.random() < 0.06 ? randomBetween(0.2, 0.55) : 0;
        keyboard.nextStrokeAt = now + 1 / speed + pause;
        keyboard.index = Math.floor(Math.random() * 39);
        keyboard.hand = keyboard.hand === 0 ? 1 : 0;
        keyboard.jitterX = (Math.random() - 0.5) * 0.008;
        keyboard.pressedAt = now;
        typingState.current.text =
          (typingState.current.text +
            keyCharacters[Math.floor(Math.random() * keyCharacters.length)])
            .slice(-190);
        typingState.current.version += 1;
      }
    }

    if (mouseRef.current && state.mode === "mouse") {
      mouseRef.current.position.x =
        SCENE_CONFIG.workstation.mouse.x + Math.sin(now * 3) * 0.035;
      mouseRef.current.position.z =
        SCENE_CONFIG.workstation.mouse.z + Math.cos(now * 2.2) * 0.025;
    }

    const keyLayout = keyboardRef.current.userData.keyLayout;
    if (!keyLayout) return;
    const leftKey = keyLayout[22];
    const rightKey = keyLayout[17];
    setAnchorTarget(
      keyboardRef.current,
      root,
      leftKey.x,
      0.1,
      leftKey.z,
      scratch.leftGoal,
      scratch,
    );
    setAnchorTarget(
      keyboardRef.current,
      root,
      rightKey.x,
      0.1,
      rightKey.z,
      scratch.rightGoal,
      scratch,
    );
    if (state.mode === "typing" && keyboard.index >= 0) {
      const key = keyLayout[keyboard.index];
      const target = keyboard.hand === 0 ? scratch.leftGoal : scratch.rightGoal;
      setAnchorTarget(
        keyboardRef.current,
        root,
        key.x + (keyboard.jitterX ?? 0),
        0.1,
        key.z,
        target,
        scratch,
      );
    }
    if (state.mode === "mouse") {
      setAnchorTarget(mouseRef.current, root, 0, 0.075, 0, scratch.rightGoal, scratch);
    } else if (state.mode === "sip") {
      const progress = THREE.MathUtils.clamp(
        (now - state.modeStartedAt) / SCENE_CONFIG.typing.sipDuration,
        0,
        1,
      );
      if (!state.mugCarried) {
        setAnchorTarget(mugRef.current, root, 0.23, 0.31, 0, scratch.rightGoal, scratch);
      } else if (progress < 0.6) {
        setAnchorTarget(headRef.current, root, 0, -0.08, -0.28, scratch.rightGoal, scratch);
      } else if (progress < 0.9) {
        scratch.anchor.copy(state.mugGripWorld);
        root.worldToLocal(scratch.anchor);
        scratch.rightGoal.copy(scratch.anchor);
      } else {
        restoreCarriedMug(state, mugRef.current);
      }

      if (
        progress >= 0.24 &&
        progress < 0.9 &&
        !state.mugCarried &&
        mugRef.current &&
        rightHandRef.current
      ) {
        scratch.anchor.set(0.23, 0.31, 0);
        mugRef.current.localToWorld(scratch.anchor);
        state.mugGripWorld.copy(scratch.anchor);
        state.mugDeskParent = mugRef.current.parent;
        rightHandRef.current.attach(mugRef.current);
        state.mugCarried = true;
      }
    } else if (contact) {
      setAnchorTarget(torsoRef.current, root, 0.62, 0.55, -0.12, scratch.rightGoal, scratch);
      scratch.rightGoal.y += Math.sin(now * 8) * 0.08;
      setAnchorTarget(torsoRef.current, root, -0.62, 0.3, -0.12, scratch.leftGoal, scratch);
      scratch.leftGoal.y += Math.sin(now * 8) * 0.06;
    }

    const targetEase = 1 - Math.exp(-frameDelta * 9);
    scratch.leftTarget.lerp(scratch.leftGoal, targetEase);
    scratch.rightTarget.lerp(scratch.rightGoal, targetEase);

    scratch.leftShoulder.set(
      -rig.shoulderWidth / 2,
      rig.shoulderOffsetY,
      rig.shoulderZ,
    );
    torsoRef.current.localToWorld(scratch.leftShoulder);
    root.worldToLocal(scratch.leftShoulder);
    scratch.rightShoulder.set(
      rig.shoulderWidth / 2,
      rig.shoulderOffsetY,
      rig.shoulderZ,
    );
    torsoRef.current.localToWorld(scratch.rightShoulder);
    root.worldToLocal(scratch.rightShoulder);
    scratch.leftHip.set(-rig.hipX, rig.hipY, rig.hipZ);
    scratch.rightHip.set(rig.hipX, rig.hipY, rig.hipZ);
    scratch.leftAnkle.set(-rig.hipX, rig.ankleY, rig.ankleZ);
    scratch.rightAnkle.set(rig.hipX, rig.ankleY, rig.ankleZ);

    solveLimb(
      leftUpperRef.current,
      leftForearmRef.current,
      leftHandRef.current,
      scratch.leftShoulder,
      scratch.leftTarget,
      rig.armUpperLength,
      rig.armLowerLength,
      scratch.leftPole,
      scratch,
    );
    leftElbowRef.current?.position.copy(scratch.elbow);
    solveLimb(
      rightUpperRef.current,
      rightForearmRef.current,
      rightHandRef.current,
      scratch.rightShoulder,
      scratch.rightTarget,
      rig.armUpperLength,
      rig.armLowerLength,
      scratch.rightPole,
      scratch,
    );
    rightElbowRef.current?.position.copy(scratch.elbow);
    solveLimb(
      leftThighRef.current,
      leftShinRef.current,
      null,
      scratch.leftHip,
      scratch.leftAnkle,
      rig.thighLength,
      rig.shinLength,
      scratch.legPole,
      scratch,
    );
    leftKneeRef.current?.position.copy(scratch.elbow);
    solveLimb(
      rightThighRef.current,
      rightShinRef.current,
      null,
      scratch.rightHip,
      scratch.rightAnkle,
      rig.thighLength,
      rig.shinLength,
      scratch.legPole,
      scratch,
    );
    rightKneeRef.current?.position.copy(scratch.elbow);
    leftFootRef.current?.position.set(-rig.hipX, rig.footY, rig.footZ);
    rightFootRef.current?.position.set(rig.hipX, rig.footY, rig.footZ);

    if (headRef.current && torsoRef.current) {
      const sip = state.mode === "sip";
      const targetYaw =
        Math.sin(now * 0.42) * 0.35 + pointer.current.x * 0.06;
      headRef.current.rotation.y +=
        ((sip ? 0.12 : targetYaw) - headRef.current.rotation.y) *
        (1 - Math.exp(-frameDelta * 3));
      headRef.current.rotation.x +=
        ((sip ? 0.12 : Math.sin(now * 2.4) * 0.025) -
          headRef.current.rotation.x) *
        (1 - Math.exp(-frameDelta * 3));
      headRef.current.position.y = rig.headCenterY + Math.sin(now * 2.4) * 0.012;
      torsoRef.current.rotation.x +=
        ((sip ? -0.08 : -0.12 + Math.sin(now * 1.5) * 0.012) -
          torsoRef.current.rotation.x) *
        (1 - Math.exp(-frameDelta * 2));
      torsoRef.current.scale.y = 1 + Math.sin(now * 1.5) * 0.01;
      root.rotation.z = Math.sin(now * 0.65) * 0.008;
      const keyAge = now - keyboard.pressedAt;
      const fingerPitch =
        keyboard.index >= 0 && keyAge >= 0 && keyAge < 0.11
          ? Math.sin((keyAge / 0.11) * Math.PI) * 0.13
          : 0;
      if (leftFingerRef.current) leftFingerRef.current.rotation.x = fingerPitch;
      if (rightFingerRef.current) rightFingerRef.current.rotation.x = fingerPitch;
      const footTap =
        state.mode === "typing" && now - keyboard.pressedAt < 0.14
          ? Math.sin(((now - keyboard.pressedAt) / 0.14) * Math.PI) * 0.035
          : 0;
      if (leftFootRef.current) leftFootRef.current.rotation.x = footTap;
      if (rightFootRef.current) rightFootRef.current.rotation.x = -footTap;
    }
  });

  return (
    <group ref={rootRef} position={position}>
      <ToonMesh
        name="pelvis"
        color="#FFFFFF"
        materialProps={{ map: trousersTexture }}
        position={[0, rig.pelvisCenterY, 0]}
      >
        <boxGeometry args={[rig.hipWidth, 0.2, 0.48]} />
      </ToonMesh>
      <ToonMesh
        ref={leftThighRef}
        name="left-thigh"
        color="#FFFFFF"
        materialProps={{ map: trousersTexture }}
      >
        <cylinderGeometry args={[rig.thighRadius * 0.92, rig.thighRadius, 1, 12]} />
      </ToonMesh>
      <ToonMesh
        ref={rightThighRef}
        name="right-thigh"
        color="#FFFFFF"
        materialProps={{ map: trousersTexture }}
      >
        <cylinderGeometry args={[rig.thighRadius * 0.92, rig.thighRadius, 1, 12]} />
      </ToonMesh>
      <ToonMesh
        ref={leftShinRef}
        name="left-shin"
        color="#FFFFFF"
        materialProps={{ map: trousersTexture }}
      >
        <cylinderGeometry args={[rig.shinRadius * 0.9, rig.shinRadius, 1, 12]} />
      </ToonMesh>
      <ToonMesh
        ref={rightShinRef}
        name="right-shin"
        color="#FFFFFF"
        materialProps={{ map: trousersTexture }}
      >
        <cylinderGeometry args={[rig.shinRadius * 0.9, rig.shinRadius, 1, 12]} />
      </ToonMesh>
      <group
        ref={leftFootRef}
        position={[
          -rig.hipX,
          rig.footY,
          rig.footZ,
        ]}
      >
        <ToonMesh name="left-foot" color="#1A1A1A">
          <boxGeometry args={[0.34, rig.footHeight, rig.footLength]} />
        </ToonMesh>
        <ToonMesh color="#FFF8EF" position={[0, -0.09, 0]}>
          <boxGeometry args={[0.36, 0.04, rig.footLength + 0.02]} />
        </ToonMesh>
        <ToonMesh color="#FFF8EF" position={[0, 0.12, -0.01]}>
          <boxGeometry args={[0.1, 0.02, 0.26]} />
        </ToonMesh>
        <ToonMesh color="#FFF8EF" position={[0, 0.14, 0.22]}>
          <boxGeometry args={[0.28, 0.07, 0.09]} />
        </ToonMesh>
        <ToonMesh color="#FF7A4D" position={[0, 0.143, 0.18]}>
          <boxGeometry args={[0.08, 0.012, 0.04]} />
        </ToonMesh>
      </group>
      <group
        ref={rightFootRef}
        position={[
          rig.hipX,
          rig.footY,
          rig.footZ,
        ]}
      >
        <ToonMesh name="right-foot" color="#1A1A1A">
          <boxGeometry args={[0.34, rig.footHeight, rig.footLength]} />
        </ToonMesh>
        <ToonMesh color="#FFF8EF" position={[0, -0.09, 0]}>
          <boxGeometry args={[0.36, 0.04, rig.footLength + 0.02]} />
        </ToonMesh>
        <ToonMesh color="#FFF8EF" position={[0, 0.12, -0.01]}>
          <boxGeometry args={[0.1, 0.02, 0.26]} />
        </ToonMesh>
        <ToonMesh color="#FFF8EF" position={[0, 0.14, 0.22]}>
          <boxGeometry args={[0.28, 0.07, 0.09]} />
        </ToonMesh>
        <ToonMesh color="#FF7A4D" position={[0, 0.143, 0.18]}>
          <boxGeometry args={[0.08, 0.012, 0.04]} />
        </ToonMesh>
      </group>

      <group
        ref={torsoRef}
        name="torso-group"
        position={[0, rig.torsoCenterY, rig.torsoZ]}
      >
        <ToonMesh
          name="torso"
          color="#1F1F26"
          scale={[1.12, 1, rig.chestDepth / rig.shoulderWidth]}
        >
          <latheGeometry args={[torsoProfile, 12]} />
        </ToonMesh>
        <ToonMesh color="#34343F" position={[0, 0.42, 0.28]} scale={[0.48, 0.34, 0.22]}>
          <sphereGeometry args={[1, 12, 8]} />
        </ToonMesh>
        <ToonMesh
          color="#FFF8EF"
          materialProps={{ map: backPrint, transparent: true, toneMapped: false }}
          position={[0, 0.2, 0.31]}
        >
          <planeGeometry args={[0.68, 0.3]} />
        </ToonMesh>
        <ToonMesh color="#FFF8EF" position={[0, -0.52, -0.28]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.34, 0.012, 5, 24]} />
        </ToonMesh>
      </group>

      <group
        ref={headRef}
        name="head-group"
        position={[0, rig.headCenterY, rig.headZ]}
      >
        <ToonMesh
          name="head"
          color={CHARACTER.skin}
          scale={[rig.headWidth / 2, rig.headHeight / 2, rig.headDepth / 2]}
        >
          <sphereGeometry args={[1, 24, 16]} />
        </ToonMesh>
        <mesh
          geometry={faceGeometry}
          position={[0, 0, 0]}
          scale={[
            (rig.headWidth / 2) * 1.006,
            (rig.headHeight / 2) * 1.006,
            (rig.headDepth / 2) * 1.006,
          ]}
          renderOrder={2}
        >
          <meshBasicMaterial
            map={faceAtlas}
            transparent
            depthWrite={false}
            toneMapped={false}
            polygonOffset
            polygonOffsetFactor={-1}
            side={THREE.DoubleSide}
          />
        </mesh>
        <ToonMesh
          color={CHARACTER.skin}
          position={[0, -rig.headHeight / 2 - rig.neckHeight / 2 + 0.015, 0.04]}
        >
          <cylinderGeometry args={[rig.neckRadius, rig.neckRadius, rig.neckHeight, 12]} />
        </ToonMesh>
        <ToonMesh
          name="hair-back-cap"
          color="#FFFFFF"
          materialProps={{ map: backCapTexture }}
          scale={[rig.headWidth / 2, rig.headHeight / 2, rig.headDepth / 2]}
        >
          <primitive object={backCapGeometry} attach="geometry" />
        </ToonMesh>
        <ToonMesh color={CHARACTER.skin} position={[-0.34, -0.015, 0.02]} scale={[0.12, 0.15, 0.1]}>
          <sphereGeometry args={[1, 12, 8]} />
        </ToonMesh>
        <ToonMesh color={CHARACTER.skin} position={[0.34, -0.015, 0.02]} scale={[0.12, 0.15, 0.1]}>
          <sphereGeometry args={[1, 12, 8]} />
        </ToonMesh>
        <ToonMesh color="#1A1A1A" position={[-0.34, -0.015, -0.055]}>
          <torusGeometry args={[0.055, 0.008, 4, 12, Math.PI * 1.55]} />
        </ToonMesh>
        <ToonMesh color="#1A1A1A" position={[0.34, -0.015, -0.055]}>
          <torusGeometry args={[0.055, 0.008, 4, 12, Math.PI * 1.55]} />
        </ToonMesh>
        <ToonMesh
          color={CHARACTER.skin}
          position={[0, -0.02, -rig.headDepth / 2 + 0.005]}
          scale={[0.035, 0.045, 0.045]}
        >
          <sphereGeometry args={[1, 10, 8]} />
        </ToonMesh>
        <group
          name="hair-loaf"
          position={[0, hairDimensions.hairlineY, rig.headDepth * 0.04]}
          scale={[
            hairDimensions.halfWidth,
            hairDimensions.hairHeight,
            hairDimensions.halfDepth,
          ]}
          userData={{
            hairBaseHalfWidth: hairDimensions.halfWidth,
            skullHalfWidthAtHairline: hairDimensions.skullHalfWidthAtHairline,
          }}
        >
          <ToonMesh name="hair-loaf-shell" color="#1A1A1A">
            <primitive object={hairLoafGeometry} attach="geometry" />
          </ToonMesh>
          <mesh position={[-0.99, 0.35, 0.1]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[0.42, 0.38]} />
            <meshBasicMaterial
              map={hairSquiggleTexture}
              transparent
              depthWrite={false}
              toneMapped={false}
              polygonOffset
              polygonOffsetFactor={-1}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
        <ToonMesh name="hair-sideburns" color="#1A1A1A">
          <primitive object={sideburnGeometry} attach="geometry" />
        </ToonMesh>
      </group>

      <ToonMesh
        ref={leftUpperRef}
        name="left-upper-arm"
        color="#1F1F26"
        position={[
          -rig.shoulderWidth / 2,
          rig.torsoCenterY + rig.shoulderOffsetY,
          rig.torsoZ + rig.shoulderZ,
        ]}
      >
        <cylinderGeometry args={[0.14, 0.16, 1, 12]} />
      </ToonMesh>
      <ToonMesh
        ref={leftForearmRef}
        name="left-forearm"
        color="#1F1F26"
        position={[-0.3, 0.65, -0.3]}
      >
        <cylinderGeometry args={[0.13, 0.14, 1, 12]} />
        <ToonMesh color="#FFF8EF" position={[0.08, 0.05, -0.1]} rotation={[0, 0, 0.2]}>
          <boxGeometry args={[0.025, 0.18, 0.025]} />
        </ToonMesh>
      </ToonMesh>
      <ToonMesh
        ref={rightUpperRef}
        name="right-upper-arm"
        color="#1F1F26"
        position={[
          rig.shoulderWidth / 2,
          rig.torsoCenterY + rig.shoulderOffsetY,
          rig.torsoZ + rig.shoulderZ,
        ]}
      >
        <cylinderGeometry args={[0.14, 0.16, 1, 12]} />
      </ToonMesh>
      <ToonMesh
        ref={rightForearmRef}
        name="right-forearm"
        color="#1F1F26"
        position={[0.3, 0.65, -0.3]}
      >
        <cylinderGeometry args={[0.13, 0.14, 1, 12]} />
      </ToonMesh>
      <ToonMesh ref={leftElbowRef} color="#1F1F26">
        <sphereGeometry args={[0.15, 10, 8]} />
      </ToonMesh>
      <ToonMesh ref={rightElbowRef} color="#1F1F26">
        <sphereGeometry args={[0.15, 10, 8]} />
      </ToonMesh>
      <ToonMesh ref={leftKneeRef} color="#FFFFFF" materialProps={{ map: trousersTexture }}>
        <sphereGeometry args={[0.23, 10, 8]} />
      </ToonMesh>
      <ToonMesh ref={rightKneeRef} color="#FFFFFF" materialProps={{ map: trousersTexture }}>
        <sphereGeometry args={[0.23, 10, 8]} />
      </ToonMesh>
      <group ref={leftHandRef} position={[-0.23, 0.66, -0.88]}>
        <ToonMesh name="left-hand" color={CHARACTER.skin}>
          <sphereGeometry args={[0.12, 9, 7]} />
        </ToonMesh>
        <ToonMesh color="#FFF8EF" position={[0, 0, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.115, 0.012, 4, 12]} />
        </ToonMesh>
        <group ref={leftFingerRef} position={[0, 0.015, -0.075]}>
          {[-0.06, -0.02, 0.02, 0.06].map((x) => (
            <ToonMesh key={x} color={CHARACTER.skin} position={[x, 0.015, -0.04]}>
              <boxGeometry args={[0.027, 0.055, 0.075]} />
            </ToonMesh>
          ))}
          <ToonMesh color={CHARACTER.skin} position={[0.105, -0.025, 0.01]} rotation={[0, 0, -0.6]}>
            <sphereGeometry args={[0.045, 7, 5]} />
          </ToonMesh>
          <ToonMesh color="#1A1A1A" position={[0, 0.047, -0.04]}>
            <boxGeometry args={[0.14, 0.008, 0.012]} />
          </ToonMesh>
        </group>
      </group>
      <group ref={rightHandRef} position={[0.23, 0.66, -0.88]}>
        <ToonMesh name="right-hand" color={CHARACTER.skin}>
          <sphereGeometry args={[0.12, 9, 7]} />
        </ToonMesh>
        <ToonMesh color="#FFF8EF" position={[0, 0, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.115, 0.012, 4, 12]} />
        </ToonMesh>
        <group ref={rightFingerRef} position={[0, 0.015, -0.075]}>
          {[-0.06, -0.02, 0.02, 0.06].map((x) => (
            <ToonMesh key={x} color={CHARACTER.skin} position={[x, 0.015, -0.04]}>
              <boxGeometry args={[0.027, 0.055, 0.075]} />
            </ToonMesh>
          ))}
          <ToonMesh color={CHARACTER.skin} position={[-0.105, -0.025, 0.01]} rotation={[0, 0, 0.6]}>
            <sphereGeometry args={[0.045, 7, 5]} />
          </ToonMesh>
          <ToonMesh color="#1A1A1A" position={[0, 0.047, -0.04]}>
            <boxGeometry args={[0.14, 0.008, 0.012]} />
          </ToonMesh>
        </group>
      </group>
    </group>
  );
};
