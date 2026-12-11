(() => {
  const canvas = document.querySelector("#room-canvas");
  const section = document.querySelector("#room-game");
  const frameElement = document.querySelector(".game-canvas-frame");
  const playButton = document.querySelector("#game-play");
  const exitButton = document.querySelector("#game-exit");
  const startOverlay = document.querySelector("#game-start-overlay");
  if (!canvas || !section || !frameElement || !playButton || !exitButton || !startOverlay) return;

  const context = canvas.getContext("2d");
  if (!context) return;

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
    { x: 225, y: 47, width: 79, height: 108 },
    { x: 20, y: 139, width: 25, height: 26 },
    { x: 169, y: 145, width: 90, height: 51 },
    { x: 144, y: 163, width: 20, height: 20 },
    { x: 261, y: 184, width: 23, height: 18 },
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
  const alternateSpriteSources = ["assets/img/Elcan.png.png"];
  let alternateSpriteIndex = 0;
  let hasSprite = false;
  let gameMode = false;
  let frameId = 0;
  let previousTime = 0;
  let savedPageState = null;

  sprite.addEventListener("load", () => {
    hasSprite = true;
    drawRoom();
  });
  sprite.addEventListener("error", () => {
    if (alternateSpriteIndex < alternateSpriteSources.length) {
      sprite.src = alternateSpriteSources[alternateSpriteIndex];
      alternateSpriteIndex += 1;
      return;
    }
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
      const delta = previousTime ? Math.min((timestamp - previousTime) / 1000, 0.05) : 0;
      previousTime = timestamp;
      movePlayer(delta);
      drawRoom();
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
    frameId = window.requestAnimationFrame(gameLoop);
  }

  function exitGame() {
    if (!gameMode) return;
    gameMode = false;
    heldDirections.clear();
    player.moving = false;
    previousTime = 0;
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
    drawRoom();
    exitButton.hidden = true;
    startOverlay.hidden = false;
    frameElement.classList.remove("is-playing");
    canvas.setAttribute("aria-label", "Pixel-art room. Press Play to begin.");
    restorePageScroll();
    playButton.focus({ preventScroll: true });
  }

  function blockGameAreaScroll(event) {
    if (gameMode) event.preventDefault();
  }

  playButton.addEventListener("click", startGame);
  exitButton.addEventListener("click", exitGame);
  section.addEventListener("wheel", blockGameAreaScroll, { passive: false });
  section.addEventListener("touchmove", blockGameAreaScroll, { passive: false });

  document.querySelector(".skip-game-link")?.addEventListener("click", () => {
    if (gameMode) exitGame();
  }, { capture: true });

  window.addEventListener("keydown", (event) => {
    if (!gameMode) return;
    if (event.code === "Escape") {
      event.preventDefault();
      exitGame();
      return;
    }

    if (event.code === "Space" || directionCodes.has(event.code)) event.preventDefault();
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