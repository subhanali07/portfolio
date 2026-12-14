/* eslint-disable react-hooks/immutability */
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PROJECT_PREVIEWS, SCENE_CONFIG } from "./sceneConfig";
import { ToonMesh } from "./SceneMaterials";

const editorLines = [
  ["const Subhan = () => {", "#FF9F5A"],
  ["  designAndBuild()", "#6FB8E0"],
  ["  return delightfulThings", "#FFFDF7"],
  ["}", "#FFF8EF"],
];
const terminalLines = [
  ["$ npm run dev", "#FF9F5A"],
  ["VITE ready in 428 ms", "#6FB8E0"],
  ["Local: http://localhost:5173/", "#FFFDF7"],
  ["press h + enter for help", "#FFF8EF"],
];
const mouseTerminalLines = [
  ["$ npm run dev", "#FF9F5A"],
  ["VITE ready in 428 ms", "#6FB8E0"],
  ["Local: http://localhost:5173/", "#FFFDF7"],
  ["watching for file changes...", "#FFF8EF"],
];

const createCanvas = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 368;
  return canvas;
};

const drawEditor = (context, typing, codeOffset, cursorVisible) => {
  context.fillStyle = "#23232B";
  context.fillRect(0, 0, 640, 368);
  context.fillStyle = "#1A1A1A";
  context.fillRect(0, 0, 640, 34);
  context.fillStyle = "#FFFDF7";
  context.font = "18px 'Space Mono', monospace";
  context.fillText("App.jsx", 26, 23);
  context.fillStyle = "#FF9F5A";
  context.fillRect(22, 31, 82, 3);

  for (let index = 0; index < editorLines.length; index += 1) {
    const y = 73 + index * 31;
    context.fillStyle = "#6FB8E0";
    context.fillText(String(index + 1 + codeOffset).padStart(2, "0"), 22, y);
    context.fillStyle = editorLines[index][1];
    context.fillText(editorLines[index][0], 68, y);
  }

  context.fillStyle = "#6FB8E0";
  context.fillText("  // still learning, still shipping", 22, 198);
  const visibleText = typing.text.slice(-190);
  const lineCount = Math.max(1, Math.ceil(visibleText.length / 46));
  const firstLine = Math.max(0, lineCount - 3);
  let finalLine = "";
  let finalY = 0;
  for (let index = 0; index < 3; index += 1) {
    const lineNumber = firstLine + index;
    if (lineNumber >= lineCount) break;
    const start = lineNumber * 46;
    const line = visibleText.slice(start, start + 46);
    const y = 236 + index * 39;
    context.fillStyle = "#6FB8E0";
    context.fillText(
      String(lineNumber + 5 + codeOffset).padStart(2, "0"),
      22,
      y,
    );
    context.fillStyle = index % 2 === 0 ? "#FFF8EF" : "#FF9F5A";
    context.fillText(line, 68, y);
    finalLine = line;
    finalY = y;
  }
  if (cursorVisible) {
    const cursorX = Math.min(610, 68 + context.measureText(finalLine).width);
    context.fillStyle = "#FF7A4D";
    context.fillRect(cursorX, finalY - 19, 3, 25);
  }
};

const drawPreview = (context, image, opacity) => {
  if (!image?.naturalWidth || opacity <= 0) return;
  const scale = Math.min(592 / image.naturalWidth, 302 / image.naturalHeight);
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  context.globalAlpha = opacity;
  context.drawImage(
    image,
    (640 - width) / 2,
    48 + (302 - height) / 2,
    width,
    height,
  );
  context.globalAlpha = 1;
};

const drawTerminal = (context, section, interaction, preview, previousPreview, fade) => {
  context.fillStyle = "#23232B";
  context.fillRect(0, 0, 640, 368);
  context.fillStyle = "#1A1A1A";
  context.fillRect(0, 0, 640, 34);
  context.fillStyle = "#FF7A4D";
  context.fillRect(18, 14, 8, 8);
  context.fillStyle = "#FF9F5A";
  context.fillRect(34, 14, 8, 8);
  context.fillStyle = "#6FB8E0";
  context.fillRect(50, 14, 8, 8);

  if (section === 3) {
    context.fillStyle = "#FFFDF7";
    context.fillRect(34, 58, 572, 270);
    context.strokeStyle = "#1A1A1A";
    context.lineWidth = 5;
    context.strokeRect(34, 58, 572, 270);
    context.fillStyle = "#FF7A4D";
    context.font = "bold 28px 'Space Mono', monospace";
    context.fillText("new message", 64, 106);
    context.fillStyle = "#1A1A1A";
    context.font = "20px 'Space Mono', monospace";
    context.fillText("to: Subhan Ali", 64, 158);
    context.fillText("subhanali200823@gmail.com", 64, 203);
    context.fillStyle = "#FF9F5A";
    context.fillRect(64, 240, 132, 42);
    context.fillStyle = "#1A1A1A";
    context.font = "bold 17px 'Space Mono', monospace";
    context.fillText("say hello", 78, 268);
    return;
  }

  if (section === 2) {
    drawPreview(context, previousPreview, 1 - fade);
    if (preview?.naturalWidth) {
      drawPreview(context, preview, fade);
    } else {
      context.save();
      context.globalAlpha = fade;
      context.translate(320, 190);
      context.rotate(Math.sin(performance.now() * 0.0007) * 0.07);
      context.fillStyle = "#FF9F5A";
      context.font = "bold 58px 'Space Mono', monospace";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText("launchit!", 0, -8);
      context.strokeStyle = "#FFFDF7";
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(-124, 42);
      context.quadraticCurveTo(0, 60, 124, 42);
      context.stroke();
      context.restore();
    }
    return;
  }

  const lines =
    interaction.mode === "mouse" ? mouseTerminalLines : terminalLines;
  context.font = "18px 'Space Mono', monospace";
  for (let index = 0; index < lines.length; index += 1) {
    context.fillStyle = lines[index][1];
    context.fillText(lines[index][0], 34, 94 + index * 48);
  }
};

const Monitor = ({
  index,
  screenRef,
  screenTexture,
}) => (
  <group
    ref={screenRef}
    name={`monitor-${index + 1}`}
    position={[
      index === 0 ? -0.71 : 0.71,
      SCENE_CONFIG.workstation.monitor.centerY - 0.48,
      SCENE_CONFIG.workstation.monitor.z,
    ]}
    rotation={[0, index === 0 ? Math.PI / 14 : -Math.PI / 14, 0]}
  >
    <ToonMesh name="monitor-bezel" color="#1A1A1A" position={[0, 0.48, 0]}>
      <boxGeometry
        args={[
          SCENE_CONFIG.workstation.monitor.width,
          SCENE_CONFIG.workstation.monitor.height,
          0.075,
        ]}
      />
    </ToonMesh>
    <ToonMesh
      color="#FFFDF7"
      name="monitor-screen"
      materialProps={{
        map: screenTexture,
        emissiveMap: screenTexture,
        emissive: "#FFFDF7",
        emissiveIntensity: 0.7,
        toneMapped: false,
      }}
      position={[0, 0.48, 0.041]}
    >
      <planeGeometry
        args={[
          SCENE_CONFIG.workstation.monitor.width - 0.08,
          SCENE_CONFIG.workstation.monitor.height - 0.08,
        ]}
      />
    </ToonMesh>
    <ToonMesh name="monitor-stand" color="#1A1A1A" position={[0, 0.13, -0.015]}>
      <boxGeometry args={[0.09, 0.56, 0.1]} />
    </ToonMesh>
    <ToonMesh color="#FF9F5A" position={[0, -0.05, 0]}>
      <cylinderGeometry args={[0.24, 0.27, 0.07, 8]} />
    </ToonMesh>
  </group>
);

export const Screens = ({
  section,
  codeOffset,
  projectId,
  typingState,
  interaction,
  screenRefs,
}) => {
  const canvases = useMemo(() => [createCanvas(), createCanvas()], []);
  const contexts = useMemo(
    () => canvases.map((canvas) => {
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Unable to create a monitor screen canvas.");
      return context;
    }),
    [canvases],
  );
  const textures = useMemo(
    () => canvases.map((canvas) => {
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;
      return texture;
    }),
    [canvases],
  );
  const previewRef = useRef({
    current: null,
    previous: null,
    fadeStarted: 0,
    version: 0,
  });
  const redrawRef = useRef({
    accumulator: 0,
    section: -1,
    codeOffset: -1,
    typingVersion: -1,
    interactionVersion: -1,
    previewVersion: -1,
    cursor: -1,
  });

  useEffect(
    () => () => {
      textures.forEach((texture) => texture.dispose());
    },
    [textures],
  );

  useEffect(() => {
    const preview = previewRef.current;
    preview.previous = preview.current;
    preview.current = null;
    preview.fadeStarted = performance.now();
    preview.version += 1;

    const source = section === 2 ? PROJECT_PREVIEWS[projectId] : null;
    if (!source) return undefined;

    const image = new Image();
    image.onload = () => {
      preview.current = image;
      preview.fadeStarted = performance.now();
      preview.version += 1;
    };
    image.onerror = (error) => {
      console.error(`Could not load project preview: ${source}`, error);
    };
    image.src = source;

    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [projectId, section]);

  useFrame(({ clock }, delta) => {
    const redraw = redrawRef.current;
    redraw.accumulator += delta;
    if (redraw.accumulator < 1 / 15) return;
    redraw.accumulator %= 1 / 15;

    const typing = typingState.current;
    const action = interaction.current;
    const cursor = Math.floor(clock.elapsedTime * 2);
    const preview = previewRef.current;
    const fade = Math.min((performance.now() - preview.fadeStarted) / 200, 1);
    if (
      redraw.section !== section ||
      redraw.codeOffset !== codeOffset ||
      redraw.typingVersion !== typing.version ||
      redraw.interactionVersion !== action.screenVersion ||
      redraw.previewVersion !== preview.version ||
      redraw.cursor !== cursor ||
      fade < 1
    ) {
      drawEditor(contexts[0], typing, codeOffset, cursor % 2 === 0);

      drawTerminal(
        contexts[1],
        section,
        action,
        preview.current,
        preview.previous,
        fade,
      );
      textures[0].needsUpdate = true;
      textures[1].needsUpdate = true;

      redraw.section = section;
      redraw.codeOffset = codeOffset;
      redraw.typingVersion = typing.version;
      redraw.interactionVersion = action.screenVersion;
      redraw.previewVersion = preview.version;
      redraw.cursor = cursor;
    }
  });

  return (
    <>
      <Monitor
        index={0}
        screenRef={(node) => {
          screenRefs.current[0] = node;
        }}
        screenTexture={textures[0]}
      />
      <Monitor
        index={1}
        screenRef={(node) => {
          screenRefs.current[1] = node;
        }}
        screenTexture={textures[1]}
      />
    </>
  );
};
