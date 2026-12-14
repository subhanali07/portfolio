import daniportfolio from "../../../assets/daniportfolio.webp";
import image from "../../../assets/image.webp";
import img1 from "../../../assets/img1.webp";
import portfolioss from "../../../assets/portfolioss.webp";
import screenshot from "../../../assets/screenshot.webp";
import webos from "../../../assets/webos.webp";

const degrees = (value) => (value * Math.PI) / 180;

const workstation = {
  platform: [5.96, 0.22, 5.96],
  rug: {
    width: 4.4,
    depth: 3.4,
    centerZ: 0.65,
    thickness: 0.03,
    topY: 0.25,
    cornerRadius: 0.12,
    crimsonField: false,
    palette: {
      ivory: "#F3E6C8",
      madder: "#A4332B",
      navy: "#1F2F55",
      gold: "#D9A441",
      teal: "#2F7F7A",
      terracotta: "#D86B3A",
      ink: "#3A2418",
    },
  },
  desk: {
    width: 3.8,
    depth: 1.5,
    topY: 1.82,
    backZ: -0.38,
  },
  monitor: {
    width: 1.25,
    height: 0.72,
    gap: 0.17,
    centerY: 2.45,
    z: -0.47,
  },
  chair: {
    x: 0,
    y: 0.18,
    z: 1,
    seatY: 1.08,
  },
  developer: {
    x: 0,
    y: 1.31,
    z: 0.05,
  },
  keyboard: {
    width: 0.95,
    depth: 0.32,
    x: 0,
    y: 1.96,
    z: 0.26,
  },
  mouse: {
    x: 0.78,
    y: 1.98,
    z: 0.27,
  },
  mug: {
    x: 1.05,
    y: 1.95,
    z: 0.45,
  },
};

const developerRig = {
    originY: workstation.developer.y,
    headHeight: 0.82,
    headWidth: 0.66,
    headDepth: 0.72,
    headCenterY: 1.43,
    neckHeight: 0.16,
    neckRadius: 0.11,
    shoulderWidth: 1.4,
    torsoHeight: 1.15,
    waistWidth: 1.0,
    hipWidth: 1.1,
    torsoCenterY: 0.52,
    chestDepth: 0.62,
    pelvisCenterY: -0.06,
    pelvisHalfHeight: 0.1,
    thighLength: 0.82,
    thighRadius: 0.22,
    shinLength: 0.8,
    shinRadius: 0.18,
    footLength: 0.62,
    footHeight: 0.22,
    hipX: 0.38,
    hipY: 0,
    hipZ: -0.27,
    kneeY: 0,
    kneeZ: -0.24,
    ankleY: 0,
    ankleZ: -0.9,
    footY: 0,
    footZ: -0.97,
    torsoZ: 0.1,
    headZ: 0.04,
    shoulderOffsetY: 0.54,
    shoulderZ: -0.06,
    armUpperLength: 0.72,
    armLowerLength: 0.64,
    armPoleZ: -0.3,
    armrestTopY: 0,
  };

const rig = {
  floorY: workstation.rug.topY - workstation.chair.y,
  seatTopY: workstation.chair.seatY + 0.1,
  developer: developerRig,
};

rig.developer.kneeY =
  rig.seatTopY + rig.developer.thighRadius - rig.developer.originY;
rig.developer.hipY = rig.developer.kneeY;
rig.developer.ankleY =
  rig.floorY + rig.developer.footHeight / 2 + 0.08 - rig.developer.originY;
rig.developer.footY =
  rig.floorY + rig.developer.footHeight / 2 - rig.developer.originY;
rig.developer.armrestTopY = rig.seatTopY + 0.28;

export const SCENE_CONFIG = {
  CHARACTER: {
    skin: "#EDB985",
  },
  sections: ["home", "about", "projects", "contact"],
  camera: {
    fov: 30,
    elevation: degrees(18),
    rightCenter: 0.71,
    rightWidth: 0.45,
    sizeMultiplier: 1.2,
    margin: 0.08,
  },
  stage: {
    poses: [
      { turn: degrees(-55), scale: 0.9, swivel: 0 },
      { turn: 0, scale: 0.86, swivel: 0 },
      { turn: degrees(30), scale: 0.92, swivel: 0 },
      { turn: degrees(65), scale: 0.9, swivel: degrees(140) },
    ],
  },
  velocity: {
    maxPixelsPerSecond: 2200,
    k: 0.18,
    minimumSpeed: -0.35,
    maximumSpeed: 0.35,
    maximumStretch: 1.12,
    maximumTilt: 0.035,
  },
  typing: {
    minimumKeysPerSecond: 6,
    maximumKeysPerSecond: 9,
    scrollSpeedBoost: 0.25,
    mouseDelayMinimum: 6,
    mouseDelayMaximum: 10,
    mouseDuration: 1.5,
    sipDelayMinimum: 12,
    sipDelayMaximum: 18,
    sipDuration: 1.2,
  },
  orbit: {
    radii: [2.65, 3.2],
    speeds: [0.12, -0.085],
    speedSmoothing: 2.8,
    minimumHeight: 1.1,
    maximumHeight: 3.35,
    hoverPull: 0.4,
  },
  workstation,
  rig,
  rug: workstation.rug,
  doodle: {
    wobbleHz: 8,
    wobbleAmplitude: 0.001,
    outlinePixels: 1.7,
  },
};

export const PROJECT_PREVIEWS = {
  2: daniportfolio,
  3: webos,
  4: screenshot,
  5: portfolioss,
  6: image,
  7: img1,
};
