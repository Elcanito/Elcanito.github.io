(() => {
  const canvas = document.querySelector("#room-canvas");
  const section = document.querySelector("#room-game");
  const frameElement = document.querySelector(".game-canvas-frame");
  const playButton = document.querySelector("#game-play");
  const exitButton = document.querySelector("#game-exit");
  const startOverlay = document.querySelector("#game-start-overlay");
  const interactionPrompt = document.querySelector("#game-object-prompt");
  const interactButton = document.querySelector("#game-interact");
  const closeupOverlay = document.querySelector("#game-closeup");
  const closeupCanvas = document.querySelector("#closeup-canvas");
  const closeupCloseButton = document.querySelector("#closeup-close");
  const closeupPartLabel = document.querySelector("#closeup-part-label");
  const closeupTitle = document.querySelector("#closeup-title");
  const closeupText = document.querySelector("#closeup-text");
  const celebration = document.querySelector("#game-celebration");
  const progressItems = [...document.querySelectorAll(".game-progress-item")];
  if (!canvas || !section || !frameElement || !playButton || !exitButton || !startOverlay) return;

  const context = canvas.getContext("2d");
  const closeupContext = closeupCanvas?.getContext("2d");
  if (!context || !closeupCanvas || !closeupContext || !interactionPrompt || !interactButton || !closeupOverlay || !closeupCloseButton || !celebration) return;

  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const width = 320;
  const height = 224;
  const heldDirections = new Set();
  const directionCodes = new Map([
    ["ArrowUp", "up"], ["KeyW", "up"],
    ["ArrowDown", "down"], ["KeyS", "down"],
    ["ArrowLeft", "left"], ["KeyA", "left"],
    ["ArrowRight", "right"], ["KeyD", "right"],
  ]);
  const collisionBoxes = [
    { x: 22, y: 94, width: 54, height: 32 },
    { x: 98, y: 43, width: 72, height: 29 },
    { x: 282, y: 48, width: 15, height: 14 },
    { x: 246, y: 88, width: 7, height: 34 },
    { x: 20, y: 139, width: 25, height: 26 },
    { x: 169, y: 145, width: 90, height: 51 },
    { x: 144, y: 163, width: 20, height: 20 },
    { x: 261, y: 184, width: 23, height: 18 },
  ];
  const interactableObjects = [
    {
      id: "mirror",
      part: "who",
      title: "Who I am",
      label: "PART 1 / WHO I AM",
      text: "I am 18 years old and I develop myself in every field.",
      type: "mirror",
      x: 59,
      y: 22,
      range: 37,
      bounds: { left: 36, top: 4, right: 83, bottom: 29 },
    },
    {
      id: "chest",
      part: "abilities",
      title: "Background and abilities",
      label: "PART 2 / BACKGROUND",
      text: "Robotics, aerospace and startup competitions, including 1st place in the 2024 Robotex sumo robot competition.",
      type: "chest",
      x: 49,
      y: 110,
      range: 42,
      bounds: { left: 19, top: 91, right: 81, bottom: 132 },
    },
    {
      id: "piano",
      part: "beyond",
      title: "Beyond the field",
      label: "PART 3 / BEYOND THE FIELD",
      text: "I am passionate about music and have experience playing the piano and singing.",
      type: "piano",
      x: 250,
      y: 140,
      range: 32,
      bounds: { left: 168, top: 130, right: 258, bottom: 197 },
    },
    {
      id: "football",
      part: "beyond",
      title: "Beyond the field",
      label: "PART 3 / BEYOND THE FIELD",
      text: "I am the future world best football player, and I take part in other athletic competitions too.",
      type: "football",
      x: 272,
      y: 193,
      range: 37,
      bounds: { left: 255, top: 180, right: 289, bottom: 207 },
    },
    {
      id: "telescope",
      part: "drive",
      title: "What drives me",
      label: "PART 4 / WHAT DRIVES ME",
      text: "I was always interested in the mysteries of the universe. I will build better robots and use them for aerospace engineering.",
      type: "telescope",
      x: 286,
      y: 140,
      range: 40,
      bounds: { left: 225, top: 45, right: 305, bottom: 154 },
    },
  ];
  const player = {
    x: 157,
    y: 156,
    collisionWidth: 12,
    collisionHeight: 8,
    speed: 78,
    facing: 1,
    walkTime: 0,
    moving: false,
  };
  const sprite = new Image();
  let hasSprite = false;
  let gameMode = false;
  let activeCloseup = null;
  let nearbyObject = null;
  let frameId = 0;
  let previousTime = 0;
  let savedPageState = null;
  let closeupCloseTimer = 0;
  let celebrationTimer = 0;
  let blackholeRotation = 0;
  let celebrationShown = false;
  const visitedParts = new Set();
  const mobileViewport = window.matchMedia("(max-width: 720px)");

  sprite.addEventListener("load", () => {
    hasSprite = true;
    drawRoom();
  });
  sprite.addEventListener("error", () => {
    hasSprite = false;
    drawRoom();
  });
  sprite.src = "assets/img/player.png";

  function fill(left, top, rectWidth, rectHeight, color) {
    context.fillStyle = color;
    context.fillRect(left, top, rectWidth, rectHeight);
  }

  function drawFloor() {
    fill(0, 0, width, height, "#191527");
    fill(16, 30, 288, 178, "#604752");

    for (let row = 0; row < 11; row += 1) {
      const top = 32 + row * 16;
      fill(16, top, 288, 1, row % 2 ? "#89636b" : "#4a3547");
      const offset = row % 2 ? 31 : 0;
      for (let column = 16 + offset; column < 304; column += 64) {
        fill(column, top, 1, 16, "#483344");
        fill(column + 2, top + 3, 7, 1, "#a17a7d");
      }
      for (let column = 30 + offset; column < 296; column += 87) {
        fill(column, top + 7, 3, 1, "#98727c");
      }
    }

    fill(0, 0, 320, 28, "#30233e");
    fill(0, 28, 320, 4, "#80596e");
    fill(0, 32, 16, 176, "#382940");
    fill(304, 32, 16, 176, "#382940");
    fill(0, 208, 320, 16, "#2d203a");
    fill(16, 204, 288, 4, "#956678");
    fill(16, 32, 2, 172, "#a17b88");
    fill(302, 32, 2, 172, "#20172d");

    for (let x = 8; x < 320; x += 32) {
      fill(x, 8, 2, 5, "#4a3651");
      fill(x + 3, 8, 1, 2, "#765676");
    }
  }

  function drawWindow() {
    fill(207, 3, 74, 28, "#18192e");
    fill(210, 5, 68, 22, "#101a32");
    fill(213, 7, 62, 18, "#1c2a4a");
    fill(210, 5, 2, 22, "#d39bc4");
    fill(276, 5, 2, 22, "#d39bc4");
    fill(210, 5, 68, 2, "#d39bc4");
    fill(210, 25, 68, 2, "#d39bc4");
    fill(242, 6, 2, 20, "#8975a7");
    fill(211, 15, 66, 2, "#8975a7");
    fill(220, 10, 2, 2, "#f6d5f3");
    fill(258, 8, 2, 2, "#d4d8ff");
    fill(269, 18, 2, 2, "#f6d5f3");
    fill(228, 20, 1, 1, "#9eb8ef");
    fill(206, 28, 76, 3, "#cf9b9d");
    fill(203, 31, 82, 2, "#4a344b");

    const moonlight = context.createRadialGradient(244, 20, 4, 244, 20, 112);
    moonlight.addColorStop(0, "rgba(136, 176, 244, 0.22)");
    moonlight.addColorStop(1, "rgba(136, 176, 244, 0)");
    context.fillStyle = moonlight;
    context.fillRect(132, 16, 224, 152);
  }

  function drawMirror() {
    fill(40, 4, 39, 3, "#6e4a68");
    fill(37, 7, 45, 18, "#b67da9");
    fill(40, 9, 39, 14, "#252b4b");
    fill(42, 10, 14, 11, "#8293bc");
    fill(58, 10, 18, 11, "#48537c");
    fill(42, 10, 2, 2, "#e5b7df");
    fill(40, 25, 39, 2, "#553c5d");
  }

  function drawRug() {
    fill(110, 82, 100, 60, "#342749");
    fill(114, 86, 92, 52, "#62466f");
    fill(119, 91, 82, 42, "#986b8c");
    fill(124, 96, 72, 32, "#69496f");
    fill(130, 102, 60, 20, "#835c7c");
    fill(137, 98, 9, 2, "#d2a0bc");
    fill(174, 98, 9, 2, "#d2a0bc");
    fill(158, 95, 4, 34, "#d2a0bc");
    fill(146, 111, 28, 2, "#d2a0bc");
    fill(150, 103, 20, 2, "#d2a0bc");
    fill(150, 119, 20, 2, "#d2a0bc");
  }

  function drawChest() {
    fill(18, 126, 62, 6, "#281d33");
    fill(22, 101, 54, 25, "#814c5d");
    fill(25, 94, 48, 11, "#b17779");
    fill(29, 97, 40, 4, "#d09a8d");
    fill(26, 108, 46, 3, "#4c3445");
    fill(29, 113, 3, 12, "#d2a477");
    fill(66, 113, 3, 12, "#d2a477");
    fill(47, 106, 7, 10, "#edcf92");
    fill(49, 108, 3, 5, "#5c4053");
    fill(28, 99, 4, 2, "#efc59b");
  }

  function drawPiano() {
    context.save();
    context.translate(-32, 0);
    fill(198, 196, 96, 7, "#281d33");
    fill(206, 153, 79, 10, "#b19aa7");
    fill(211, 163, 70, 29, "#c9b0b4");
    fill(214, 165, 64, 13, "#f5e5d0");
    for (let column = 218; column < 276; column += 8) fill(column, 165, 2, 9, "#33293b");
    fill(211, 163, 70, 2, "#f2d5c7");
    fill(214, 187, 5, 10, "#70516c");
    fill(276, 187, 5, 10, "#70516c");
    fill(216, 154, 3, 8, "#dfb4bb");
    fill(229, 153, 2, 9, "#dfb4bb");
    fill(243, 153, 2, 9, "#dfb4bb");

    context.fillStyle = "#d8c0bb";
    context.beginPath();
    context.moveTo(204, 154);
    context.lineTo(225, 133);
    context.lineTo(287, 133);
    context.lineTo(281, 153);
    context.closePath();
    context.fill();
    fill(225, 132, 62, 3, "#f3ded0");
    fill(281, 135, 5, 16, "#90748e");
    context.restore();
  }

  function drawPianoStool() {
    context.save();
    context.translate(-32, 0);
    fill(174, 184, 28, 4, "#2b2034");
    fill(177, 164, 22, 10, "#cfb0ad");
    fill(180, 166, 16, 4, "#f0d7c6");
    fill(180, 174, 3, 10, "#745775");
    fill(193, 174, 3, 10, "#745775");
    context.restore();
  }

  function drawPlant() {
    fill(17, 169, 30, 4, "#291d34");
    fill(22, 152, 20, 17, "#89536d");
    fill(24, 154, 16, 3, "#c2838c");
    fill(31, 126, 2, 28, "#678f70");
    fill(20, 134, 12, 4, "#789d77");
    fill(19, 140, 12, 3, "#6e966f");
    fill(33, 130, 12, 4, "#81a77a");
    fill(34, 123, 8, 4, "#719970");
    fill(25, 122, 7, 3, "#83a47a");
  }

  function drawBookshelf() {
    fill(98, 43, 73, 4, "#38273e");
    fill(101, 47, 67, 24, "#654454");
    fill(104, 49, 62, 2, "#d4a681");
    fill(106, 51, 6, 18, "#c28491");
    fill(114, 53, 7, 16, "#8580a5");
    fill(123, 50, 7, 19, "#d8b27e");
    fill(132, 52, 8, 17, "#9c709b");
    fill(142, 49, 8, 20, "#be8796");
    fill(152, 53, 8, 16, "#798aaa");
    fill(161, 52, 5, 17, "#d5a176");
    fill(98, 72, 73, 3, "#38273e");
  }

  function drawFootball() {
    fill(259, 203, 27, 4, "#2b2034");
    fill(261, 185, 23, 18, "#eee1d0");
    fill(265, 182, 15, 4, "#fff0dd");
    fill(258, 190, 4, 8, "#b4a1ad");
    fill(283, 190, 4, 8, "#a792a2");
    fill(268, 188, 9, 8, "#55425d");
    fill(264, 198, 5, 2, "#856c87");
    fill(277, 198, 4, 2, "#856c87");
  }

  function drawTelescope() {
    context.save();
    context.translate(-30, 0);
    fill(255, 109, 49, 6, "#291d33");
    fill(275, 77, 3, 45, "#c29ab3");
    fill(262, 116, 28, 3, "#695277");

    context.save();
    context.translate(279, 65);
    context.rotate(-0.56);
    fill(-11, -7, 64, 16, "#705780");
    fill(-5, -10, 48, 4, "#c5a0bc");
    fill(0, 9, 43, 3, "#3a2a4d");
    fill(38, -9, 9, 20, "#d49fc6");
    fill(48, -7, 6, 16, "#94dcf4");
    fill(50, -3, 2, 9, "#f2e1ff");
    fill(-12, -8, 4, 18, "#e5b6d2");
    context.restore();

    fill(276, 90, 3, 32, "#b28ca9");
    fill(266, 117, 3, 33, "#715978");
    fill(284, 117, 3, 33, "#715978");
    fill(275, 117, 3, 33, "#997899");
    fill(263, 149, 7, 3, "#382b47");
    fill(282, 149, 7, 3, "#382b47");
    fill(272, 149, 7, 3, "#382b47");

    const lensGlow = context.createRadialGradient(304, 49, 1, 304, 49, 35);
    lensGlow.addColorStop(0, "rgba(146, 216, 255, 0.24)");
    lensGlow.addColorStop(1, "rgba(146, 216, 255, 0)");
    context.fillStyle = lensGlow;
    context.fillRect(269, 14, 70, 70);
    context.restore();
  }

  function drawWallLamp() {
    const glow = context.createRadialGradient(188, 34, 2, 188, 34, 88);
    glow.addColorStop(0, "rgba(255, 194, 134, 0.27)");
    glow.addColorStop(0.35, "rgba(231, 153, 126, 0.1)");
    glow.addColorStop(1, "rgba(231, 153, 126, 0)");
    context.fillStyle = glow;
    context.fillRect(100, 0, 176, 122);
    fill(179, 7, 18, 6, "#72506d");
    fill(183, 13, 10, 9, "#d89c89");
    fill(185, 22, 6, 6, "#f5d399");
    fill(183, 28, 10, 2, "#a16a79");
  }

  function drawDecor() {
    drawMirror();
    drawBookshelf();
    drawWallLamp();
    drawRug();
    drawChest();
    drawPiano();
    drawPianoStool();
    drawFootball();
    drawPlant();
    drawTelescope();
  }

  function drawNearbyHighlight() {
    if (!nearbyObject || !gameMode || activeCloseup) return;

    const object = nearbyObject;
    const glow = context.createRadialGradient(object.x, object.y, 3, object.x, object.y, 38);
    glow.addColorStop(0, "rgba(209, 157, 255, 0.24)");
    glow.addColorStop(0.55, "rgba(174, 117, 244, 0.11)");
    glow.addColorStop(1, "rgba(174, 117, 244, 0)");
    context.fillStyle = glow;
    context.fillRect(object.x - 38, object.y - 38, 76, 76);
    context.strokeStyle = "rgba(222, 188, 255, 0.5)";
    context.lineWidth = 1;
    context.strokeRect(object.bounds.left, object.bounds.top, object.bounds.right - object.bounds.left, object.bounds.bottom - object.bounds.top);
  }

  function closeFill(left, top, rectWidth, rectHeight, color) {
    closeupContext.fillStyle = color;
    closeupContext.fillRect(left, top, rectWidth, rectHeight);
  }

  function drawCloseupBackdrop(tint = "#17112a") {
    const backdrop = closeupContext.createLinearGradient(0, 0, 0, closeupCanvas.height);
    backdrop.addColorStop(0, "#0c0b1a");
    backdrop.addColorStop(0.62, tint);
    backdrop.addColorStop(1, "#24192d");
    closeupContext.fillStyle = backdrop;
    closeupContext.fillRect(0, 0, closeupCanvas.width, closeupCanvas.height);

    const stars = [
      [34, 36], [88, 82], [133, 29], [194, 66], [261, 32],
      [324, 76], [374, 28], [438, 62], [56, 156], [410, 174],
    ];
    stars.forEach(([starX, starY], index) => {
      closeFill(starX, starY, index % 3 === 0 ? 3 : 2, index % 3 === 0 ? 3 : 2, index % 2 ? "#c2bbf2" : "#f4dff5");
    });
  }

  function drawMirrorCloseup() {
    drawCloseupBackdrop("#29203d");
    closeFill(91, 24, 298, 190, "#674763");
    closeFill(101, 34, 278, 170, "#c58bb2");
    closeFill(112, 45, 256, 148, "#222744");
    closeFill(126, 59, 104, 119, "#8293bc");
    closeFill(239, 59, 115, 119, "#4e5980");
    closeFill(126, 59, 8, 8, "#f1d9ee");
    closeFill(112, 194, 256, 7, "#48334c");

    if (hasSprite && sprite.complete && sprite.naturalWidth) {
      const characterHeight = 126;
      const characterWidth = characterHeight * sprite.naturalWidth / sprite.naturalHeight;
      closeupContext.save();
      closeupContext.globalAlpha = 0.92;
      closeupContext.imageSmoothingEnabled = false;
      closeupContext.drawImage(sprite, 205 - characterWidth / 2, 189 - characterHeight, characterWidth, characterHeight);
      closeupContext.restore();
    } else {
      closeFill(207, 91, 66, 54, "#d9a482");
      closeFill(201, 82, 78, 20, "#35233e");
      closeFill(198, 139, 84, 55, "#77538d");
      closeFill(220, 111, 6, 6, "#35243d");
      closeFill(248, 111, 6, 6, "#35243d");
    }
  }

  function drawChestCloseup() {
    drawCloseupBackdrop("#382038");
    closeFill(70, 190, 340, 16, "#291b31");
    closeFill(107, 124, 266, 76, "#8a4d60");
    closeFill(91, 101, 298, 28, "#c0827f");
    closeFill(105, 107, 270, 11, "#e0a193");
    closeFill(116, 145, 248, 9, "#493247");
    closeFill(127, 174, 15, 24, "#e2b27a");
    closeFill(338, 174, 15, 24, "#e2b27a");
    closeFill(210, 141, 60, 38, "#e5c27e");
    closeFill(221, 130, 38, 18, "#f2d89a");
    closeFill(223, 112, 34, 28, "#655277");
    closeFill(228, 119, 8, 7, "#9fe4f1");
    closeFill(245, 119, 8, 7, "#9fe4f1");
    closeFill(236, 130, 10, 4, "#39283f");
    closeFill(231, 141, 5, 14, "#cfad74");
    closeFill(244, 141, 5, 14, "#cfad74");
    closeFill(202, 180, 77, 5, "#f2dbab");
  }

  function drawPianoCloseup() {
    drawCloseupBackdrop("#31213a");
    closeFill(0, 177, 480, 63, "#483146");
    closeFill(27, 55, 426, 150, "#c3a2a3");
    closeFill(37, 65, 406, 122, "#e9d8c8");
    closeFill(37, 65, 406, 8, "#f4e7d8");
    for (let key = 0; key < 14; key += 1) {
      const keyX = 39 + key * 29;
      closeFill(keyX, 75, 2, 110, "#90768e");
      if (key < 13 && key % 7 !== 2 && key % 7 !== 6) closeFill(keyX + 18, 74, 12, 59, "#34283d");
    }
    closeFill(37, 186, 406, 5, "#9e7d8c");
    closeFill(60, 34, 275, 7, "#d2b6b4");
  }

  function drawFootballCloseup() {
    drawCloseupBackdrop("#1b2439");
    const ballShadow = closeupContext.createRadialGradient(241, 183, 15, 241, 183, 160);
    ballShadow.addColorStop(0, "rgba(9, 7, 18, 0.8)");
    ballShadow.addColorStop(1, "rgba(9, 7, 18, 0)");
    closeupContext.fillStyle = ballShadow;
    closeupContext.fillRect(80, 46, 320, 190);
    closeupContext.fillStyle = "#e8e0d9";
    closeupContext.beginPath();
    closeupContext.arc(240, 119, 83, 0, Math.PI * 2);
    closeupContext.fill();
    closeupContext.fillStyle = "#45374e";
    closeupContext.beginPath();
    closeupContext.moveTo(240, 73);
    closeupContext.lineTo(269, 94);
    closeupContext.lineTo(258, 126);
    closeupContext.lineTo(222, 126);
    closeupContext.lineTo(211, 94);
    closeupContext.closePath();
    closeupContext.fill();
    [[185, 87], [295, 88], [188, 151], [292, 152], [240, 190]].forEach(([patchX, patchY]) => {
      closeupContext.beginPath();
      closeupContext.arc(patchX, patchY, 15, 0, Math.PI * 2);
      closeupContext.fill();
    });
    closeFill(159, 89, 15, 3, "#b3a5b2");
    closeFill(307, 135, 14, 3, "#b3a5b2");
  }

  function drawTelescopeCloseup() {
    drawCloseupBackdrop("#101a37");
    const nebula = closeupContext.createRadialGradient(242, 122, 8, 242, 122, 210);
    nebula.addColorStop(0, "rgba(158, 94, 238, 0.2)");
    nebula.addColorStop(0.5, "rgba(94, 70, 176, 0.1)");
    nebula.addColorStop(1, "rgba(21, 29, 68, 0)");
    closeupContext.fillStyle = nebula;
    closeupContext.fillRect(20, 0, 440, 240);
    closeupContext.save();
    closeupContext.translate(242, 120);
    closeupContext.rotate(blackholeRotation);
    closeupContext.scale(1, 0.28);
    const disk = closeupContext.createRadialGradient(0, 0, 28, 0, 0, 126);
    disk.addColorStop(0, "rgba(30, 12, 52, 0)");
    disk.addColorStop(0.54, "rgba(142, 79, 226, 0.25)");
    disk.addColorStop(0.62, "rgba(241, 156, 255, 0.95)");
    disk.addColorStop(0.7, "rgba(115, 195, 255, 0.88)");
    disk.addColorStop(0.79, "rgba(142, 79, 226, 0.35)");
    disk.addColorStop(1, "rgba(142, 79, 226, 0)");
    closeupContext.fillStyle = disk;
    closeupContext.shadowColor = "rgba(194, 120, 255, 0.9)";
    closeupContext.shadowBlur = 20;
    closeupContext.beginPath();
    closeupContext.arc(0, 0, 126, 0, Math.PI * 2);
    closeupContext.fill();
    closeupContext.restore();
    const horizon = closeupContext.createRadialGradient(242, 120, 16, 242, 120, 57);
    horizon.addColorStop(0, "#03030a");
    horizon.addColorStop(0.82, "#070611");
    horizon.addColorStop(1, "rgba(10, 7, 20, 0)");
    closeupContext.fillStyle = horizon;
    closeupContext.beginPath();
    closeupContext.arc(242, 120, 57, 0, Math.PI * 2);
    closeupContext.fill();
  }

  function drawCloseup(object) {
    if (object.type === "mirror") drawMirrorCloseup();
    else if (object.type === "chest") drawChestCloseup();
    else if (object.type === "piano") drawPianoCloseup();
    else if (object.type === "football") drawFootballCloseup();
    else if (object.type === "telescope") drawTelescopeCloseup();
  }

  function getNearbyObject() {
    if (!gameMode || activeCloseup) return null;

    let nearestObject = null;
    let nearestDistance = Infinity;
    interactableObjects.forEach((object) => {
      const distance = Math.hypot(player.x - object.x, player.y - object.y);
      if (distance <= object.range && distance < nearestDistance) {
        nearestObject = object;
        nearestDistance = distance;
      }
    });
    return nearestObject;
  }

  function updateInteractionPrompt() {
    const object = nearbyObject;
    const isNearObject = gameMode && !activeCloseup && Boolean(object);
    interactionPrompt.hidden = !isNearObject || mobileViewport.matches;
    interactButton.hidden = !isNearObject || !mobileViewport.matches;

    if (!isNearObject || !object) {
      interactButton.setAttribute("aria-label", "Interact with nearby object");
      return;
    }

    interactionPrompt.setAttribute("aria-label", `Press E to interact with ${object.id}`);
    interactButton.setAttribute("aria-label", `Interact with ${object.id}`);

    const frameBounds = frameElement.getBoundingClientRect();
    const canvasBounds = canvas.getBoundingClientRect();
    const scaleX = canvasBounds.width / width;
    const scaleY = canvasBounds.height / height;
    interactionPrompt.style.left = `${canvasBounds.left - frameBounds.left + object.x * scaleX}px`;
    interactionPrompt.style.top = `${canvasBounds.top - frameBounds.top + object.y * scaleY}px`;
  }

  function updateProgress(part) {
    visitedParts.add(part);
    progressItems.forEach((item) => {
      item.classList.toggle("is-visited", visitedParts.has(item.dataset.progress));
    });
  }

  function showCelebration() {
    if (celebrationShown || visitedParts.size < 4) return;
    celebrationShown = true;
    celebration.hidden = false;
    window.clearTimeout(celebrationTimer);
    celebrationTimer = window.setTimeout(() => {
      celebration.hidden = true;
    }, 4200);
  }

  function openCloseup(object) {
    if (!gameMode || activeCloseup || !object) return;

    window.clearTimeout(closeupCloseTimer);
    heldDirections.clear();
    player.moving = false;
    activeCloseup = object;
    updateProgress(object.part);
    closeupPartLabel.textContent = object.label;
    closeupTitle.textContent = object.title;
    closeupText.textContent = object.text;
    closeupOverlay.hidden = false;
    closeupOverlay.classList.remove("is-closing");
    drawCloseup(object);
    window.requestAnimationFrame(() => closeupOverlay.classList.add("is-visible"));
    closeupCloseButton.focus({ preventScroll: true });
    updateInteractionPrompt();
  }

  function closeCloseup() {
    if (!activeCloseup || closeupOverlay.classList.contains("is-closing")) return;

    closeupOverlay.classList.add("is-closing");
    closeupOverlay.classList.remove("is-visible");
    heldDirections.clear();
    closeupCloseTimer = window.setTimeout(() => {
      activeCloseup = null;
      closeupOverlay.classList.remove("is-closing");
      closeupOverlay.hidden = true;
      nearbyObject = getNearbyObject();
      updateInteractionPrompt();
      drawRoom();
      if (gameMode) canvas.focus({ preventScroll: true });
      showCelebration();
    }, 340);
  }

  function activateNearbyObject() {
    if (nearbyObject) openCloseup(nearbyObject);
  }

  function handleCanvasClick(event) {
    if (!gameMode || activeCloseup) return;

    const bounds = canvas.getBoundingClientRect();
    const clickX = (event.clientX - bounds.left) / bounds.width * width;
    const clickY = (event.clientY - bounds.top) / bounds.height * height;
    const clickedObjects = interactableObjects
      .filter((object) => clickX >= object.bounds.left
        && clickX <= object.bounds.right
        && clickY >= object.bounds.top
        && clickY <= object.bounds.bottom)
      .map((object) => ({ object, distance: Math.hypot(player.x - object.x, player.y - object.y) }))
      .filter(({ object, distance }) => distance <= object.range)
      .sort((first, second) => first.distance - second.distance);

    if (clickedObjects.length) openCloseup(clickedObjects[0].object);
  }

  function drawFallbackPlayer(bounce, squash) {
    const displayScale = canvas.getBoundingClientRect().width / width;
    const characterScale = 56 / displayScale / 36;
    context.save();
    context.translate(Math.round(player.x), Math.round(player.y - bounce));
    context.scale(player.facing * squash.horizontal * characterScale, squash.vertical * characterScale);
    fill(-10, -3, 20, 3, "#261c32");
    fill(-8, -34, 16, 9, "#372542");
    fill(-9, -31, 18, 11, "#d9a482");
    fill(-9, -35, 18, 6, "#35233e");
    fill(-7, -21, 14, 4, "#97678f");
    fill(-12, -17, 24, 12, "#77538d");
    fill(-15, -16, 4, 10, "#d9a482");
    fill(11, -16, 4, 10, "#d9a482");
    fill(-10, -6, 8, 5, "#45405c");
    fill(2, -6, 8, 5, "#45405c");
    fill(-12, -2, 10, 3, "#282236");
    fill(2, -2, 10, 3, "#282236");
    fill(-5, -28, 2, 2, "#38243d");
    fill(3, -28, 2, 2, "#38243d");
    context.restore();
  }

  function drawPlayer() {
    const bounce = player.moving ? Math.abs(Math.sin(player.walkTime * 10)) * 2 : 0;
    const bounceAmount = Math.abs(Math.sin(player.walkTime * 10));
    const squash = player.moving
      ? { horizontal: 1.04, vertical: 0.96 + bounceAmount * 0.04 }
      : { horizontal: 1, vertical: 1 };

    if (hasSprite && sprite.complete && sprite.naturalWidth && sprite.naturalHeight) {
      const displayScale = canvas.getBoundingClientRect().width / width;
      const spriteHeight = 56 / displayScale;
      const spriteWidth = spriteHeight * sprite.naturalWidth / sprite.naturalHeight;
      context.save();
      context.imageSmoothingEnabled = false;
      context.translate(Math.round(player.x), Math.round(player.y - bounce));
      context.scale(player.facing * squash.horizontal, squash.vertical);
      context.drawImage(sprite, -spriteWidth / 2, -spriteHeight, spriteWidth, spriteHeight);
      context.restore();
      return;
    }

    drawFallbackPlayer(bounce, squash);
  }

  function drawRoom() {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.save();
    context.scale(canvas.width / width, canvas.height / height);
    drawFloor();
    drawWindow();
    drawDecor();
    drawNearbyHighlight();
    drawPlayer();
    context.restore();
    context.setTransform(1, 0, 0, 1, 0, 0);
  }

  function collidesAt(playerX, footY) {
    const left = playerX - player.collisionWidth / 2;
    const right = playerX + player.collisionWidth / 2;
    const top = footY - player.collisionHeight;
    const bottom = footY - 1;

    if (left < 18 || right > 302 || top < 32 || bottom > 202) return true;
    return collisionBoxes.some((box) => left < box.x + box.width
      && right > box.x
      && top < box.y + box.height
      && bottom > box.y);
  }

  function movePlayer(delta) {
    if (activeCloseup) {
      player.moving = false;
      return;
    }

    const horizontal = Number(heldDirections.has("right")) - Number(heldDirections.has("left"));
    const vertical = Number(heldDirections.has("down")) - Number(heldDirections.has("up"));

    if (!horizontal && !vertical) {
      player.moving = false;
      return;
    }

    let normalizedX = horizontal;
    let normalizedY = vertical;
    if (normalizedX && normalizedY) {
      normalizedX *= Math.SQRT1_2;
      normalizedY *= Math.SQRT1_2;
    }
    if (normalizedX) player.facing = Math.sign(normalizedX);

    const stepX = normalizedX * player.speed * delta;
    const stepY = normalizedY * player.speed * delta;
    let moved = false;

    if (!collidesAt(player.x + stepX, player.y)) {
      player.x += stepX;
      moved ||= stepX !== 0;
    }
    if (!collidesAt(player.x, player.y + stepY)) {
      player.y += stepY;
      moved ||= stepY !== 0;
    }

    player.moving = moved;
    if (moved) player.walkTime += delta;
  }

  function gameLoop(timestamp) {
    frameId = 0;
    if (!gameMode) return;

    if (timestamp - previousTime >= 1000 / 30) {
      const delta = previousTime ? Math.min((timestamp - previousTime) / 1000, 0.1) : 0;
      previousTime = timestamp;
      movePlayer(delta);
      nearbyObject = getNearbyObject();
      updateInteractionPrompt();
      drawRoom();
      if (activeCloseup) {
        if (activeCloseup.type === "telescope" && !motionPreference.matches) blackholeRotation += delta * 0.65;
        drawCloseup(activeCloseup);
      }
    }

    frameId = window.requestAnimationFrame(gameLoop);
  }

  function lockPageScroll() {
    const body = document.body;
    savedPageState = {
      scrollY: window.scrollY,
      htmlOverflow: document.documentElement.style.overflow,
      htmlScrollBehavior: document.documentElement.style.scrollBehavior,
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyLeft: body.style.left,
      bodyRight: body.style.right,
      bodyWidth: body.style.width,
    };

    document.documentElement.style.overflow = "hidden";
    document.documentElement.style.scrollBehavior = "auto";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${savedPageState.scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
  }

  function restorePageScroll() {
    if (!savedPageState) return;

    const body = document.body;
    const previousState = savedPageState;
    savedPageState = null;
    document.documentElement.style.overflow = previousState.htmlOverflow;
    document.documentElement.style.scrollBehavior = "auto";
    body.style.overflow = previousState.bodyOverflow;
    body.style.position = previousState.bodyPosition;
    body.style.top = previousState.bodyTop;
    body.style.left = previousState.bodyLeft;
    body.style.right = previousState.bodyRight;
    body.style.width = previousState.bodyWidth;
    window.scrollTo(0, previousState.scrollY);
    document.documentElement.style.scrollBehavior = previousState.htmlScrollBehavior;
  }

  function startGame() {
    if (gameMode) return;
    gameMode = true;
    heldDirections.clear();
    const sectionBounds = section.getBoundingClientRect();
    const centeredOffset = Math.max(0, (window.innerHeight - sectionBounds.height) / 2);
    const scrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, Math.max(0, window.scrollY + sectionBounds.top - centeredOffset));
    document.documentElement.style.scrollBehavior = scrollBehavior;
    lockPageScroll();
    startOverlay.hidden = true;
    exitButton.hidden = false;
    frameElement.classList.add("is-playing");
    canvas.setAttribute("aria-label", "Pixel-art room. Game active. Use WASD or arrow keys to move; press Escape to exit.");
    canvas.focus({ preventScroll: true });
    previousTime = 0;
    nearbyObject = getNearbyObject();
    updateInteractionPrompt();
    frameId = window.requestAnimationFrame(gameLoop);
  }

  function exitGame() {
    if (!gameMode) return;
    gameMode = false;
    heldDirections.clear();
    player.moving = false;
    activeCloseup = null;
    nearbyObject = null;
    previousTime = 0;
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
    window.clearTimeout(closeupCloseTimer);
    window.clearTimeout(celebrationTimer);
    drawRoom();
    interactionPrompt.hidden = true;
    interactButton.hidden = true;
    closeupOverlay.hidden = true;
    closeupOverlay.classList.remove("is-visible", "is-closing");
    celebration.hidden = true;
    exitButton.hidden = true;
    startOverlay.hidden = false;
    frameElement.classList.remove("is-playing");
    canvas.setAttribute("aria-label", "Pixel-art room. Press Play to begin.");
    restorePageScroll();
    playButton.focus({ preventScroll: true });
  }

  function blockGameAreaScroll(event) {
    if (gameMode && !event.target.closest(".game-closeup-card")) event.preventDefault();
  }

  playButton.addEventListener("click", startGame);
  exitButton.addEventListener("click", exitGame);
  closeupCloseButton.addEventListener("click", closeCloseup);
  interactButton.addEventListener("click", activateNearbyObject);
  canvas.addEventListener("click", handleCanvasClick);
  closeupOverlay.addEventListener("click", (event) => {
    if (event.target === closeupOverlay) closeCloseup();
  });
  section.addEventListener("wheel", blockGameAreaScroll, { passive: false });
  section.addEventListener("touchmove", blockGameAreaScroll, { passive: false });
  mobileViewport.addEventListener("change", updateInteractionPrompt);
  window.addEventListener("resize", updateInteractionPrompt, { passive: true });

  document.querySelector(".skip-game-link")?.addEventListener("click", () => {
    if (gameMode) exitGame();
  }, { capture: true });

  window.addEventListener("keydown", (event) => {
    if (!gameMode) return;

    if (activeCloseup) {
      if (event.code === "Escape") {
        event.preventDefault();
        closeCloseup();
      } else if (event.code === "Tab") {
        event.preventDefault();
        closeupCloseButton.focus({ preventScroll: true });
      } else if (event.code === "Space" || event.code === "KeyE" || directionCodes.has(event.code)) {
        event.preventDefault();
      }
      return;
    }

    if (event.code === "Escape") {
      event.preventDefault();
      exitGame();
      return;
    }

    if (event.code === "Space" || directionCodes.has(event.code)) event.preventDefault();
    if (event.code === "KeyE") {
      event.preventDefault();
      if (!event.repeat) activateNearbyObject();
      return;
    }
    const direction = directionCodes.get(event.code);
    if (!direction) return;
    heldDirections.add(direction);
  });

  window.addEventListener("keyup", (event) => {
    if (!gameMode) return;
    const direction = directionCodes.get(event.code);
    if (direction) heldDirections.delete(direction);
  });

  window.addEventListener("blur", () => heldDirections.clear());

  document.querySelectorAll(".game-direction").forEach((button) => {
    const direction = button.dataset.direction;
    let pulseTimer = 0;

    button.addEventListener("pointerdown", (event) => {
      if (!gameMode) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      heldDirections.add(direction);
    });

    const releaseDirection = () => heldDirections.delete(direction);
    button.addEventListener("pointerup", releaseDirection);
    button.addEventListener("pointercancel", releaseDirection);
    button.addEventListener("lostpointercapture", releaseDirection);
    button.addEventListener("click", (event) => {
      if (!gameMode || event.detail !== 0) return;
      window.clearTimeout(pulseTimer);
      heldDirections.add(direction);
      pulseTimer = window.setTimeout(releaseDirection, 180);
    });
  });

  drawRoom();
})();