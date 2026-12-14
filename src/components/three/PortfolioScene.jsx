import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { createPortal } from "react-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import { OBB } from "three/addons/math/OBB.js";
import { Icons } from "./scene/Icons";
import { SceneMaterials } from "./scene/SceneMaterials";
import { Workstation } from "./scene/Workstation";
import { SCENE_CONFIG } from "./scene/sceneConfig";

gsap.registerPlugin(ScrollTrigger);

const DEBUG_ENABLED =
  import.meta.env.DEV ||
  new URLSearchParams(window.location.search).get("debug") === "1";

const getSectionCenters = () =>
  SCENE_CONFIG.sections
    .map((id) => document.getElementById(id))
    .filter(Boolean)
    .map((section) => {
      const bounds = section.getBoundingClientRect();
      return bounds.top + window.scrollY + bounds.height / 2;
    });

const isDescendantOf = (object, root) => {
  let node = object;
  while (node) {
    if (node === root) return true;
    node = node.parent;
  }
  return false;
};

const collectSceneParts = (root, category, stage, excludedRoot = null) => {
  const parts = [];
  const inverseStage = new THREE.Matrix4().copy(stage.matrixWorld).invert();
  const relativeMatrix = new THREE.Matrix4();
  const instanceMatrix = new THREE.Matrix4();
  const partMatrix = new THREE.Matrix4();

  root?.traverse((object) => {
    if (
      !object.isMesh ||
      !object.geometry ||
      object.material?.isShaderMaterial ||
      (excludedRoot && isDescendantOf(object, excludedRoot))
    ) {
      return;
    }

    object.updateWorldMatrix(true, false);
    if (!object.geometry.boundingBox) {
      object.geometry.computeBoundingBox();
    }
    const sourceBounds = object.geometry.boundingBox;
    if (!sourceBounds) return;

    relativeMatrix.multiplyMatrices(inverseStage, object.matrixWorld);
    let node = object;
    while (node !== root && !node.name) node = node.parent;
    const name = node.name || `${category}-part`;
    const instanceCount = object.isInstancedMesh ? object.count : 1;
    for (let instance = 0; instance < instanceCount; instance += 1) {
      if (object.isInstancedMesh) {
        object.getMatrixAt(instance, instanceMatrix);
        partMatrix.multiplyMatrices(relativeMatrix, instanceMatrix);
      } else {
        partMatrix.copy(relativeMatrix);
      }
      const bounds = sourceBounds.clone().applyMatrix4(partMatrix);
      const orientedBounds = new OBB(
        sourceBounds.getCenter(new THREE.Vector3()),
        sourceBounds.getSize(new THREE.Vector3()).multiplyScalar(0.5),
      ).applyMatrix4(partMatrix);
      parts.push({
        category,
        name: object.isInstancedMesh ? `${name}-${instance}` : name,
        bounds,
        orientedBounds,
      });
    }
  });

  return parts;
};

const getPenetration = (first, second) => {
  const depthX = Math.min(first.max.x, second.max.x) - Math.max(first.min.x, second.min.x);
  const depthY = Math.min(first.max.y, second.max.y) - Math.max(first.min.y, second.min.y);
  const depthZ = Math.min(first.max.z, second.max.z) - Math.max(first.min.z, second.min.z);
  return depthX > 0 && depthY > 0 && depthZ > 0
    ? Math.min(depthX, depthY, depthZ)
    : 0;
};

const rigJointPairs = new Set([
  "left-thigh|pelvis",
  "pelvis|right-thigh",
  "left-shin|left-thigh",
  "right-shin|right-thigh",
  "left-foot|left-shin",
  "right-foot|right-shin",
  "left-forearm|left-hand",
  "right-forearm|right-hand",
  "left-forearm|left-upper-arm",
  "right-forearm|right-upper-arm",
  "left-upper-arm|torso",
  "right-upper-arm|torso",
  "head|torso",
]);

const isExpectedContact = (body, other, mode) => {
  const pair = [body.name, other.name].sort().join("|");
  if (body.category === "body" && other.category === "body") {
    return true;
  }
  if (rigJointPairs.has(pair)) return true;
  if (
    body.category === "body" &&
    other.category === "chair" &&
    !body.name.endsWith("-foot") &&
    !body.name.endsWith("-shin")
  ) {
    return true;
  }
  if (
    body.category === "body" &&
    other.category === "desk" &&
    /arm|hand/.test(body.name) &&
    ["keyboard", "mouse", "mug", "deskmat", "desk-top"].includes(other.name)
  ) {
    return true;
  }
  if (
    other.name === "chair-seat" &&
    ["pelvis", "left-thigh", "right-thigh"].includes(body.name)
  ) {
    return true;
  }
  if (other.name === "platform" && body.name.endsWith("-foot")) return true;
  if (body.name.endsWith("-hand")) {
    if (other.name === "keyboard" && mode === "typing") return true;
    if (other.name === "mouse" && mode === "mouse") return true;
    if (other.name === "mug" && mode === "sip") return true;
  }
  return false;
};

const getScreenBounds = (object, camera, rect) => {
  if (!object) return null;
  const bounds = new THREE.Box3().setFromObject(object);
  if (bounds.isEmpty()) return null;
  const point = new THREE.Vector3();
  const screen = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
  for (let corner = 0; corner < 8; corner += 1) {
    point
      .set(
        corner & 1 ? bounds.max.x : bounds.min.x,
        corner & 2 ? bounds.max.y : bounds.min.y,
        corner & 4 ? bounds.max.z : bounds.min.z,
      )
      .project(camera);
    const x = rect.left + ((point.x + 1) / 2) * rect.width;
    const y = rect.top + ((1 - point.y) / 2) * rect.height;
    screen.left = Math.min(screen.left, x);
    screen.right = Math.max(screen.right, x);
    screen.top = Math.min(screen.top, y);
    screen.bottom = Math.max(screen.bottom, y);
  }
  return screen;
};

const SceneContents = ({
  ready,
  onReady,
  section,
  setSection,
  codeOffset,
  setCodeOffset,
  projectId,
  velocity,
  labelRef,
  onBadgeHover,
}) => {
  const { camera, gl: renderer, scene, size } = useThree();
  const rendererRef = useRef(renderer);
  const introRef = useRef(null);
  const stageRef = useRef(null);
  const workstationRef = useRef(null);
  const iconGroupRef = useRef(null);
  const swivelRef = useRef(null);
  const deskRef = useRef(null);
  const screensRef = useRef(null);
  const chairRef = useRef(null);
  const developerRef = useRef(null);
  const mouseRef = useRef(null);
  const keyboardRef = useRef(null);
  const mugRef = useRef(null);
  const contactProgress = useRef({ value: 0 });
  const pointer = useRef({ x: 0, y: 0 });
  const registry = useRef([]);
  const hoveredBadge = useRef(null);
  const boneLinesRef = useRef(null);
  const frameStatsRef = useRef({
    samples: new Float32Array(90),
    count: 0,
    cursor: 0,
    lastFrameMs: 0,
    renderCalls: 0,
  });
  const boneLineEndpoints = useMemo(
    () => [new THREE.Vector3(), new THREE.Vector3()],
    [],
  );
  const screenRefs = useRef([]);
  const centersRef = useRef([]);
  const lastSection = useRef(-1);
  const lastCodeOffset = useRef(-1);
  const introPlayed = useRef(false);
  const sceneReadyRef = useRef(false);
  const keyboardState = useRef({
    index: -1,
    pressedAt: -1,
    nextStrokeAt: 0,
    jitterX: 0,
  });
  const typingState = useRef({
    text: "const Subhan = () => ",
    version: 0,
  });
  const interaction = useRef({
    mode: "typing",
    screenVersion: 0,
    nextMouseAt: 0,
    nextSipAt: 0,
    mugCarried: false,
    mugDeskParent: null,
    mugGripWorld: new THREE.Vector3(),
  });
  const assemblyRefs = useMemo(
    () => ({
      desk: deskRef,
      screens: screensRef,
      chair: chairRef,
      developer: developerRef,
    }),
    [],
  );
  const fitBounds = useMemo(() => new THREE.Box3(), []);
  const fitSize = useMemo(() => new THREE.Vector3(), []);
  const fitCenter = useMemo(() => new THREE.Vector3(), []);
  const debugPose = useMemo(() => {
    if (new URLSearchParams(window.location.search).get("debug") !== "1") {
      return null;
    }
    const pose = new URLSearchParams(window.location.search).get("pose");
    return ["front", "back", "left", "right", "contact"].includes(pose)
      ? pose
      : null;
  }, []);
  const setSectionValue = useCallback(
    (value) => setSection(value),
    [setSection],
  );

  useEffect(() => {
    const debugRequested = DEBUG_ENABLED;
    if (!debugRequested || !stageRef.current || !swivelRef.current) {
      return undefined;
    }
    rendererRef.current = renderer;

    const bodyParts = new Set([
      "pelvis",
      "left-thigh",
      "right-thigh",
      "left-shin",
      "right-shin",
      "left-foot",
      "right-foot",
      "torso",
      "head",
      "left-upper-arm",
      "right-upper-arm",
      "left-forearm",
      "right-forearm",
      "left-hand",
      "right-hand",
    ]);
    const checkClearance = () => {
      const stage = stageRef.current;
      const swivel = swivelRef.current;
      if (!stage || !swivel) return { violationCount: 0, violations: [] };
      const originalTurn = stage.rotation.y;
      const originalSwivel = swivel.rotation.y;
      const violations = [];
      const threshold = 0.015;

      try {
        SCENE_CONFIG.stage.poses.forEach((pose, stageIndex) => {
          stage.rotation.y = pose.turn;
          stage.updateWorldMatrix(true, true);
          [0, THREE.MathUtils.degToRad(140)].forEach((swivelAngle) => {
            swivel.rotation.y = swivelAngle;
            stage.updateWorldMatrix(true, true);

            const body = collectSceneParts(
              developerRef.current,
              "body",
              stage,
            ).filter((part) => bodyParts.has(part.name));
            const chair = collectSceneParts(
              chairRef.current,
              "chair",
              stage,
              developerRef.current,
            );
            const desk = [
              ...collectSceneParts(deskRef.current, "desk", stage),
              ...collectSceneParts(screensRef.current, "desk", stage),
            ];
            const pairs = [];
            for (let first = 0; first < body.length; first += 1) {
              for (let second = first + 1; second < body.length; second += 1) {
                pairs.push([body[first], body[second]]);
              }
            }
            for (const bodyPart of body) {
              for (const other of [...chair, ...desk]) {
                pairs.push([bodyPart, other]);
              }
            }
            for (const chairPart of chair) {
              for (const deskPart of desk) pairs.push([chairPart, deskPart]);
            }

            for (const [first, second] of pairs) {
              const penetration = getPenetration(first.bounds, second.bounds);
              if (
                penetration <= threshold ||
                !first.orientedBounds.intersectsOBB(second.orientedBounds)
              ) {
                continue;
              }
              if (
                first.category === "body" &&
                isExpectedContact(first, second, interaction.current.mode)
              ) {
                continue;
              }
              if (
                second.category === "body" &&
                isExpectedContact(second, first, interaction.current.mode)
              ) {
                continue;
              }
              if (
                first.name === "platform" ||
                second.name === "platform" ||
                (first.name === "chair-seat" &&
                  ["pelvis", "left-thigh", "right-thigh"].includes(second.name)) ||
                (second.name === "chair-seat" &&
                  ["pelvis", "left-thigh", "right-thigh"].includes(first.name))
              ) {
                continue;
              }
              violations.push({
                stage: SCENE_CONFIG.sections[stageIndex],
                swivel: THREE.MathUtils.radToDeg(swivelAngle),
                first: first.name,
                second: second.name,
                penetration: Number(penetration.toFixed(4)),
                firstBounds: {
                  min: first.bounds.min.toArray(),
                  max: first.bounds.max.toArray(),
                },
                secondBounds: {
                  min: second.bounds.min.toArray(),
                  max: second.bounds.max.toArray(),
                },
              });
            }
          });
        });
      } finally {
        stage.rotation.y = originalTurn;
        swivel.rotation.y = originalSwivel;
        stage.updateWorldMatrix(true, true);
      }

      if (violations.length) {
        console.error("Scene clearance violations:", violations);
      } else {
        console.info("Scene clearance check passed with zero violations.");
      }
      return { violationCount: violations.length, violations };
    };

    const getBadgePositions = () => {
      const icons = iconGroupRef.current;
      if (!icons) return [];
      icons.updateWorldMatrix(true, true);
      camera.updateMatrixWorld();
      const rect = renderer.domElement.getBoundingClientRect();
      return icons.children.map((child) => {
        const world = child.getWorldPosition(new THREE.Vector3()).project(camera);
        return {
          name: child.name.replace(/^tech-badge-/, ""),
          x: rect.left + ((world.x + 1) / 2) * rect.width,
          y: rect.top + ((1 - world.y) / 2) * rect.height,
          scale: child.getWorldScale(new THREE.Vector3()).x,
          inView: world.z > -1 && world.z < 1,
        };
      });
    };

    const getMetrics = () => {
      const activeRenderer = rendererRef.current;
      const stats = frameStatsRef.current;
      const samples = Array.from(
        stats.samples.slice(0, stats.count),
      ).sort((first, second) => first - second);
      return {
        renderCalls: stats.renderCalls,
        frameMs: {
          last: stats.lastFrameMs,
          average:
            samples.reduce((total, sample) => total + sample, 0) /
            Math.max(1, samples.length),
          p95: samples[Math.min(samples.length - 1, Math.floor(samples.length * 0.95))] ?? 0,
        },
        heapBytes: performance.memory?.usedJSHeapSize ?? null,
        rendererMemory: { ...activeRenderer.info.memory },
      };
    };
    const measure = () => {
      const stage = stageRef.current;
      const workstation = workstationRef.current;
      const developer = developerRef.current;
      if (!stage || !workstation || !developer) {
        return null;
      }

      stage.updateWorldMatrix(true, true);
      camera.updateMatrixWorld();
      const rect = renderer.domElement.getBoundingClientRect();
      const width = window.innerWidth;
      const height = window.innerHeight;
      const platform = workstation.getObjectByName("platform");
      const desk = workstation.getObjectByName("desk-top");
      const rug = workstation.getObjectByName("rug-surface");
      const head = developer.getObjectByName("head-group");
      const hair = developer.getObjectByName("hair-loaf");
      const leftFoot = developer.getObjectByName("left-foot");
      const rightFoot = developer.getObjectByName("right-foot");
      const platformBounds = getScreenBounds(platform, camera, rect);
      const deskBounds = getScreenBounds(desk, camera, rect);
      const headBounds = getScreenBounds(head, camera, rect);
      const leftFootBounds = getScreenBounds(leftFoot, camera, rect);
      const rightFootBounds = getScreenBounds(rightFoot, camera, rect);
      if (
        !platformBounds ||
        !deskBounds ||
        !headBounds ||
        !leftFootBounds ||
        !rightFootBounds
      ) {
        return null;
      }

      const platformCenter = platform.getWorldPosition(new THREE.Vector3());
      platformCenter.project(camera);
      const platformCenterX =
        rect.left + ((platformCenter.x + 1) / 2) * rect.width;
      const rugMap = rug?.material?.map;
      return {
        viewport: { width, height },
        objectScales: {
          workstation: workstation.getWorldScale(new THREE.Vector3()).toArray(),
          chair: chairRef.current.getWorldScale(new THREE.Vector3()).toArray(),
          developer: developer.getWorldScale(new THREE.Vector3()).toArray(),
        },
        developerHeightPx:
          Math.max(leftFootBounds.bottom, rightFootBounds.bottom) -
          headBounds.top,
        developerParts: {
          head: headBounds,
          leftFoot: leftFootBounds,
          rightFoot: rightFootBounds,
        },
        deskWidthPx: deskBounds.right - deskBounds.left,
        hairBaseRatio:
          hair?.userData.hairBaseHalfWidth /
          hair?.userData.skullHalfWidthAtHairline,
        rugTexture: {
          applied: Boolean(rugMap),
          width: rugMap?.image?.width ?? 0,
          height: rugMap?.image?.height ?? 0,
          colorSpace: rugMap?.colorSpace ?? null,
        },
        platform: {
          left: platformBounds.left,
          right: platformBounds.right,
          top: platformBounds.top,
          bottom: platformBounds.bottom,
        },
        platformCenterXFraction: platformCenterX / width,
      };
    };
    const checkFraming = () => {
      const stage = stageRef.current;
      if (!stage) return { violationCount: 1, violations: [] };
      const originalTurn = stage.rotation.y;
      const turns = [-55, 0, 30, 65];
      const reports = [];
      try {
        for (const turn of turns) {
          stage.rotation.y = THREE.MathUtils.degToRad(turn);
          stage.updateWorldMatrix(true, true);
          const result = measure();
          const violations = [];
          if (!result) {
            violations.push("Scene measurement unavailable.");
          } else {
            if (
              result.platformCenterXFraction < 0.62 ||
              result.platformCenterXFraction > 0.76
            ) {
              violations.push("Platform centre is outside 0.62-0.76W.");
            }
            if (result.platform.right > result.viewport.width * 0.97) {
              violations.push("Platform right edge exceeds 0.97W.");
            }
            if (
              !Number.isFinite(result.hairBaseRatio) ||
              result.hairBaseRatio > 1.05
            ) {
              violations.push("Hair base is wider than 1.05× the skull at the hairline.");
            }
          }
          reports.push({ turn, measurement: result, violations });
        }
      } finally {
        stage.rotation.y = originalTurn;
        stage.updateWorldMatrix(true, true);
      }

      const violations = reports.filter((report) => report.violations.length);
      if (violations.length) {
        console.error("Scene framing violations:", violations);
      }
      return { violationCount: violations.length, reports };
    };
    const checkNotebookBaselines = () => {
      const page = document.querySelector(".notebook-page");
      if (!page) return { violationCount: 1, lines: [], reason: "Notebook page not found." };
      const style = window.getComputedStyle(page);
      const paragraph = page.querySelector("p");
      const paragraphStyle = window.getComputedStyle(paragraph);
      const lineHeight = Number.parseFloat(paragraphStyle.lineHeight);
      const fontSize = Number.parseFloat(paragraphStyle.fontSize);
      const ruleOffset = Number.parseFloat(style.backgroundPositionY);
      const pageTop = page.getBoundingClientRect().top;
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Unable to measure notebook text baselines.");
      context.font = `${paragraphStyle.fontWeight} ${fontSize}px ${paragraphStyle.fontFamily}`;
      const ascent = context.measureText("Hg").actualBoundingBoxAscent;
      const lines = [];
      page.querySelectorAll("p").forEach((paragraph, paragraphIndex) => {
        const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
        const lineTops = new Set();
        while (walker.nextNode()) {
          const node = walker.currentNode;
          if (
            !node.textContent?.trim() ||
            node.parentElement?.closest(".notebook-page__name")
          ) {
            continue;
          }
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const rect of range.getClientRects()) {
            const top = Math.round(rect.top * 10) / 10;
            lineTops.add(top);
          }
        }
        const firstTextTop = Math.min(...lineTops);
        const paragraphTop = paragraph.getBoundingClientRect().top - pageTop;
        [...lineTops].forEach((top) => {
          const lineIndex = Math.round((top - firstTextTop) / lineHeight);
          const baseline =
            paragraphTop +
            lineIndex * lineHeight +
            (lineHeight - fontSize) / 2 +
            ascent;
          const phase = ((baseline - ruleOffset) % lineHeight + lineHeight) % lineHeight;
          const delta = Math.min(phase, lineHeight - phase);
          lines.push({
            paragraph: paragraphIndex,
            top: Number((top - pageTop).toFixed(2)),
            baseline: Number(baseline.toFixed(2)),
            rulePhase: Number(phase.toFixed(2)),
            ruleDelta: Number(delta.toFixed(2)),
          });
        });
      });
      const violations = lines.filter((line) => line.ruleDelta > 1);
      return {
        violationCount: violations.length,
        fontSize,
        nameFontSize: Number.parseFloat(
          window.getComputedStyle(page.querySelector(".notebook-page__name")).fontSize,
        ),
        lineHeight,
        ruleOffset,
        pageWidth: page.getBoundingClientRect().width,
        documentWidth: document.documentElement.scrollWidth,
        lines,
        violations,
      };
    };
    const previousAutoReset = rendererRef.current.info.autoReset;
    rendererRef.current.info.autoReset = false;
    window.__sceneDebug = {
      checkClearance,
      checkFraming,
      checkNotebookBaselines,
      getBadgePositions,
      getMetrics,
      measure,
    };
    return () => {
      rendererRef.current.info.autoReset = previousAutoReset;
      if (window.__sceneDebug?.getMetrics === getMetrics) {
        delete window.__sceneDebug;
      }
    };
  }, [camera, interaction, renderer, size.height, size.width]);

  useEffect(() => {
    const debugRequested =
      new URLSearchParams(window.location.search).get("debug") === "1";
    if (!debugRequested) return undefined;

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(48);
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.LineBasicMaterial({
      color: "#1A1A1A",
      depthTest: false,
    });
    const lines = new THREE.LineSegments(geometry, material);
    lines.renderOrder = 1000;
    scene.add(lines);
    boneLinesRef.current = { lines, positions };
    return () => {
      scene.remove(lines);
      geometry.dispose();
      material.dispose();
      boneLinesRef.current = null;
    };
  }, [scene]);

  useEffect(() => {
    if (!stageRef.current || !swivelRef.current) return undefined;

    const poses = SCENE_CONFIG.stage.poses;
    const sectionElements = SCENE_CONFIG.sections
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const measureProgress = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      centersRef.current = getSectionCenters().map((center) =>
        THREE.MathUtils.clamp(
          (center - window.innerHeight * 0.52) / maxScroll,
          0,
          1,
        ),
      );
    };

    measureProgress();
    gsap.set(stageRef.current.rotation, { y: poses[0].turn });
    gsap.set(stageRef.current.scale, {
      x: poses[0].scale,
      y: poses[0].scale,
      z: poses[0].scale,
    });
    gsap.set(swivelRef.current.rotation, { y: poses[0].swivel });

    const setScrollVelocity = gsap.quickTo(velocity.current, "value", {
      duration: 0.22,
      ease: "power2.out",
    });
    const updateSceneState = (trigger) => {
      const scrollCenter = window.scrollY + window.innerHeight * 0.52;
      const elements = sectionElements;
      let nextSection = 0;
      for (let index = 0; index < elements.length; index += 1) {
        const bounds = elements[index].getBoundingClientRect();
        const top = bounds.top + window.scrollY;
        const bottom = top + bounds.height;
        if (scrollCenter >= top && scrollCenter < bottom) {
          nextSection = index;
          break;
        }
        if (scrollCenter >= bottom) nextSection = index;
      }

      if (nextSection !== lastSection.current) {
        lastSection.current = nextSection;
        setSectionValue(nextSection);
      }
      if (nextSection === 1 && elements[1]) {
        const bounds = elements[1].getBoundingClientRect();
        const offset = Math.max(
          0,
          Math.floor((scrollCenter - bounds.top - window.scrollY) / 260),
        );
        if (offset !== lastCodeOffset.current) {
          lastCodeOffset.current = offset;
          setCodeOffset(offset);
        }
      }

      const normalizedVelocity = THREE.MathUtils.clamp(
        (trigger?.getVelocity() ?? 0) /
          SCENE_CONFIG.velocity.maxPixelsPerSecond,
        -1,
        1,
      );
      setScrollVelocity(normalizedVelocity);
    };

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: document.body,
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
        invalidateOnRefresh: true,
        onUpdate: updateSceneState,
        onRefresh: measureProgress,
        onScrubComplete: () => setScrollVelocity(0),
      },
    });
    timeline.to({}, { duration: 1 }, 0);

    for (let index = 0; index < poses.length - 1; index += 1) {
      const start = centersRef.current[index] ?? index / poses.length;
      const end =
        centersRef.current[index + 1] ?? (index + 1) / poses.length;
      const duration = Math.max(0.001, end - start);
      const target = poses[index + 1];
      timeline.to(
        stageRef.current.rotation,
        { y: target.turn, duration, ease: "none" },
        start,
      );
      timeline.to(
        stageRef.current.scale,
        {
          x: target.scale,
          y: target.scale,
          z: target.scale,
          duration,
          ease: "none",
        },
        start,
      );
      timeline.to(
        swivelRef.current.rotation,
        { y: target.swivel, duration, ease: "none" },
        start,
      );
      timeline.to(
        contactProgress.current,
        {
          value: index === poses.length - 2 ? 1 : 0,
          duration,
          ease: "none",
        },
        start,
      );
    }

    updateSceneState(timeline.scrollTrigger);
    ScrollTrigger.refresh();
    const handleResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      timeline.scrollTrigger?.kill();
      timeline.kill();
      setScrollVelocity.tween?.kill();
    };
  }, [
    setCodeOffset,
    setSectionValue,
    size.height,
    size.width,
    velocity,
  ]);

  useLayoutEffect(() => {
    if (!ready || !introRef.current || !workstationRef.current) return undefined;

    introRef.current.visible = true;
    workstationRef.current.updateWorldMatrix(true, true);
    fitBounds.setFromObject(workstationRef.current);
    if (fitBounds.isEmpty()) return undefined;
    fitBounds.getSize(fitSize);
    fitBounds.getCenter(fitCenter);

    const aspect = size.width / Math.max(1, size.height);
    const verticalFov = THREE.MathUtils.degToRad(SCENE_CONFIG.camera.fov);
    const horizontalTangent = Math.tan(verticalFov / 2) * aspect;
    const pivot = stageRef.current.getWorldPosition(new THREE.Vector3());
    const widthAcrossTurns = Math.hypot(fitSize.x, fitSize.z);
    const distanceForWidth =
      widthAcrossTurns /
      (2 *
        horizontalTangent *
        SCENE_CONFIG.camera.rightWidth *
        (1 - SCENE_CONFIG.camera.margin * 2));
    const marginScale = 1 - SCENE_CONFIG.camera.margin * 2;
    const distanceForHeight =
      fitSize.y / (2 * Math.tan(verticalFov / 2) * marginScale);
    const distance =
      Math.max(distanceForWidth, distanceForHeight, 7) /
      SCENE_CONFIG.camera.sizeMultiplier;
    const viewWidth = 2 * distance * horizontalTangent;
    const targetX =
      pivot.x - viewWidth * (SCENE_CONFIG.camera.rightCenter - 0.5);
    const targetY = fitCenter.y;
    const elevation = SCENE_CONFIG.camera.elevation;
    camera.position.set(
      targetX,
      targetY + Math.sin(elevation) * distance,
      pivot.z + Math.cos(elevation) * distance,
    );
    camera.lookAt(targetX, targetY, pivot.z);
    camera.updateProjectionMatrix();

  }, [
    camera,
    fitBounds,
    fitCenter,
    fitSize,
    ready,
    size.height,
    size.width,
  ]);

  useLayoutEffect(() => {
    if (!ready || !introRef.current || introPlayed.current) return undefined;

    const popRefs = [deskRef, screensRef, chairRef, developerRef, iconGroupRef];
    popRefs.forEach((ref) => {
      if (ref.current) ref.current.scale.setScalar(0.01);
    });
    const intro = gsap.timeline();
    intro.fromTo(
      introRef.current.position,
      { y: -0.5 },
      { y: 0, duration: 0.6, ease: "power2.out" },
      0,
    );
    const delays = [0.02, 0.18, 0.36, 0.52, 0.68];
    popRefs.forEach((ref, index) => {
      if (!ref.current) return;
      intro.to(
        ref.current.scale,
        {
          x: 1,
          y: 1,
          z: 1,
          duration: 0.56,
          ease: "elastic.out(1, 0.72)",
        },
        delays[index],
      );
    });
    intro.eventCallback("onComplete", () => {
      introPlayed.current = true;
    });

    return () => {
      intro.kill();
      if (!introPlayed.current) {
        popRefs.forEach((ref) => ref.current?.scale.setScalar(1));
      }
    };
  }, [ready]);

  useFrame(({ camera: activeCamera, gl, size: activeSize }, delta) => {
    if (!sceneReadyRef.current) {
      sceneReadyRef.current = true;
      onReady();
    }

    if (DEBUG_ENABLED) {
      const stats = frameStatsRef.current;
      stats.lastFrameMs = delta * 1000;
      stats.renderCalls = gl.info.render.calls;
      gl.info.reset();
      stats.samples[stats.cursor] = stats.lastFrameMs;
      stats.cursor = (stats.cursor + 1) % stats.samples.length;
      stats.count = Math.min(stats.count + 1, stats.samples.length);
    }

    const badge = hoveredBadge.current;
    if (labelRef.current && badge?.node) {
      badge.node.getWorldPosition(labelPosition);
      labelPosition.project(activeCamera);
      labelRef.current.style.left = `${((labelPosition.x + 1) / 2) * activeSize.width}px`;
      labelRef.current.style.top = `${((1 - labelPosition.y) / 2) * activeSize.height}px`;
    }

    if (debugPose && stageRef.current && swivelRef.current) {
      const debugAngles = {
        front: Math.PI,
        back: 0,
        left: -Math.PI / 2,
        right: Math.PI / 2,
        contact: Math.PI,
      };
      stageRef.current.rotation.y = 0;
      swivelRef.current.rotation.y = debugAngles[debugPose];
      contactProgress.current.value = debugPose === "contact" ? 1 : 0;
      if (debugPose === "contact") {
        interaction.current.mode = "wave";
      } else if (interaction.current.mode === "wave") {
        interaction.current.mode = "typing";
      }
    }

    const boneLines = boneLinesRef.current;
    const segments = interaction.current.debugSegments;
    if (!boneLines || !segments) return;
    let offset = 0;
    for (const segment of segments) {
      if (!segment) continue;
      boneLineEndpoints[0].set(0, -0.5, 0);
      boneLineEndpoints[1].set(0, 0.5, 0);
      segment.localToWorld(boneLineEndpoints[0]);
      segment.localToWorld(boneLineEndpoints[1]);
      boneLines.positions[offset] = boneLineEndpoints[0].x;
      boneLines.positions[offset + 1] = boneLineEndpoints[0].y;
      boneLines.positions[offset + 2] = boneLineEndpoints[0].z;
      boneLines.positions[offset + 3] = boneLineEndpoints[1].x;
      boneLines.positions[offset + 4] = boneLineEndpoints[1].y;
      boneLines.positions[offset + 5] = boneLineEndpoints[1].z;
      offset += 6;
    }
    boneLines.lines.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <group ref={introRef} visible={ready}>
      <group ref={stageRef}>
        <Workstation
          assemblyRefs={assemblyRefs}
          workstationRef={workstationRef}
          swivelRef={swivelRef}
          section={section}
          codeOffset={codeOffset}
          projectId={projectId}
          velocity={velocity}
          screenRefs={screenRefs}
          interaction={interaction}
          keyboardState={keyboardState}
          typingState={typingState}
          contactProgress={contactProgress}
          mouseRef={mouseRef}
          keyboardRef={keyboardRef}
          mugRef={mugRef}
          pointer={pointer}
          ready={ready}
        />
      </group>
      <Icons
        groupRef={iconGroupRef}
        registry={registry}
        hoveredBadge={hoveredBadge}
        velocity={velocity}
        pointer={pointer}
        onBadgeHover={onBadgeHover}
      />
    </group>
  );
};

const labelPosition = new THREE.Vector3();

const PortfolioScene = () => {
  const [ready, setReady] = useState(false);
  const [section, setSection] = useState(0);
  const [codeOffset, setCodeOffset] = useState(0);
  const [projectId, setProjectId] = useState(null);
  const [hoveredBadge, setHoveredBadge] = useState(null);
  const [documentVisible, setDocumentVisible] = useState(
    () => document.visibilityState === "visible",
  );
  const velocity = useRef({ value: 0 });
  const labelRef = useRef(null);
  const onBadgeHover = useCallback((badge) => setHoveredBadge(badge), []);
  const onSceneReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    const updateVisibility = () =>
      setDocumentVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    const handleProjectHover = (event) => {
      setProjectId(event.detail?.id ?? null);
    };
    window.addEventListener("project-hover", handleProjectHover);
    return () => window.removeEventListener("project-hover", handleProjectHover);
  }, []);

  return (
    <div
      className="three-scene-layer"
      role="region"
      aria-label="Interactive 3D developer desk"
    >
      <Canvas
        aria-hidden="true"
        dpr={Math.min(window.devicePixelRatio || 1, 1.5)}
        frameloop={documentVisible ? "always" : "never"}
        camera={{
          position: [0, 0, 12],
          fov: SCENE_CONFIG.camera.fov,
          near: 0.1,
          far: 60,
        }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }}
        fallback={null}
      >
        <ambientLight intensity={1.6} />
        <directionalLight position={[4, 6, 8]} intensity={2.6} />
        <directionalLight position={[-4, 3, 5]} intensity={0.9} />
        <SceneMaterials>
          <SceneContents
            ready={ready}
            onReady={onSceneReady}
            section={section}
            setSection={setSection}
            codeOffset={codeOffset}
            setCodeOffset={setCodeOffset}
            projectId={projectId}
            velocity={velocity}
            labelRef={labelRef}
            onBadgeHover={onBadgeHover}
          />
        </SceneMaterials>
      </Canvas>
      {createPortal(
        <div
          ref={labelRef}
          aria-hidden="true"
          className={`three-scene-hover-label ${hoveredBadge ? "is-visible" : ""}`}
        >
          {hoveredBadge && (
            <>
              <span>{hoveredBadge.name}</span>
              {hoveredBadge.level && <small>{hoveredBadge.level}</small>}
            </>
          )}
        </div>,
        document.body,
      )}
      <nav className="three-scene-keyboard-nav" aria-label="3D scene shortcuts">
        <a href="#home">Return to home from the 3D scene</a>
        <a href="#about">Open About from the 3D scene</a>
        <a href="#projects">Open Projects from the 3D scene</a>
        <a href="#contact">Open Contact from the 3D scene</a>
      </nav>
    </div>
  );
};

export default PortfolioScene;
