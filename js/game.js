(() => {
  const canvas = document.querySelector("#room-canvas");
  const section = document.querySelector("#room-game");
  if (!canvas || !section) return;

  const context = canvas.getContext("2d");
  if (!context) return;

  const width = canvas.width;
  const height = canvas.height;
  const heldDirections = new Set();
  const directionKeys = new Map([
    ["ArrowUp", "up"], ["w", "up"], ["W", "up"],
    ["ArrowDown", "down"], ["s", "down"], ["S", "down"],
    ["ArrowLeft", "left"], ["a", "left"], ["A", "left"],
    ["ArrowRight", "right"], ["d", "right"], ["D", "right"],
  ]);
  const obstacles = [
    { x: 34, y: 145, width: 52, height: 39 },
    { x: 204, y: 150, width: 82, height: 38 },
    { x: 184, y: 158, width: 18, height: 20 },
    { x: 132, y: 94, width: 19, height: 19 },
    { x: 264, y: 48, width: 17, height: 42 },
  ];
  const player = { x: 153, y: 119, radiusX: 8, radiusY: 11, speed: 74 };
  const sprite = new Image();
  let hasSprite = false;
  let frameId = 0;
  let previousTime = 0;

  sprite.addEventListener("load", () => {
    hasSprite = true;
    drawRoom();
  });
  sprite.addEventListener("error", () => {
    hasSprite = false;
    drawRoom();
  });
  sprite.src = "assets/img/player.png";

  function fill(x, y, w, h, color) {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  }

  function drawFloor() {
    fill(0, 0, width, height, "#24192b");
    fill(16, 29, 288, 180, "#634651");

    for (let row = 0; row < 11; row += 1) {
      const y = 32 + row * 16;
      fill(16, y, 288, 1, row % 2 ? "#805b62" : "#543a49");
      const offset = row % 2 ? 31 : 0;
      for (let x = 16 + offset; x < 304; x += 64) {
        fill(x, y, 1, 16, "#503644");
        fill(x + 2, y + 3, 7, 1, "#89636a");
      }
      for (let x = 30 + offset; x < 296; x += 87) {
        fill(x, y + 7, 3, 1, "#906974");
      }
    }

    fill(0, 0, 320, 28, "#31233d");
    fill(0, 28, 320, 4, "#77546a");
    fill(0, 32, 16, 176, "#382941");
    fill(304, 32, 16, 176, "#382941");
    fill(0, 208, 320, 16, "#2e2039");
    fill(16, 204, 288, 4, "#8c626d");
    fill(16, 32, 2, 172, "#95717a");
    fill(302, 32, 2, 172, "#20182c");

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
    fill(97, 135, 92, 48, "#342749");
    fill(101, 139, 84, 40, "#58436d");
    fill(105, 143, 76, 32, "#8a5f83");
    fill(109, 147, 68, 24, "#644769");
    fill(114, 152, 8, 2, "#c08db4");
    fill(164, 152, 8, 2, "#c08db4");
    fill(137, 147, 12, 2, "#c08db4");
    fill(137, 167, 12, 2, "#c08db4");
  }

  function drawChest() {
    fill(31, 179, 55, 5, "#302137");
    fill(34, 151, 52, 31, "#7b4858");
    fill(36, 147, 48, 9, "#a56b70");
    fill(38, 149, 44, 4, "#be8580");
    fill(38, 158, 44, 2, "#4b3443");
    fill(42, 163, 2, 18, "#d1a26f");
    fill(62, 163, 2, 18, "#d1a26f");
    fill(56, 160, 7, 10, "#e4c087");
    fill(58, 162, 3, 5, "#614557");
    fill(39, 153, 4, 2, "#d49a8b");
  }

  function drawPiano() {
    fill(199, 183, 91, 6, "#302137");
    fill(207, 151, 79, 8, "#3b2737");
    fill(211, 159, 73, 23, "#211824");
    fill(214, 162, 66, 11, "#eee1d0");
    for (let x = 218; x < 278; x += 8) fill(x, 162, 2, 7, "#302535");
    fill(211, 160, 73, 2, "#bb8a9e");
    fill(215, 180, 5, 9, "#4a3041");
    fill(274, 180, 5, 9, "#4a3041");
    fill(216, 152, 3, 7, "#c189a8");
    fill(228, 150, 2, 8, "#c189a8");
    fill(240, 150, 2, 8, "#c189a8");

    fill(183, 163, 20, 5, "#b77b9b");
    fill(185, 168, 16, 10, "#54394f");
    fill(187, 176, 3, 9, "#bd8aa5");
    fill(197, 176, 3, 9, "#bd8aa5");
  }

  function drawFootball() {
    fill(136, 91, 11, 3, "#31243b");
    fill(133, 95, 16, 12, "#d8c6b8");
    fill(136, 92, 11, 3, "#eee0d5");
    fill(132, 98, 3, 6, "#b5a3a8");
    fill(148, 98, 3, 6, "#aa929f");
    fill(139, 96, 5, 5, "#58435b");
    fill(136, 103, 5, 2, "#776078");
    fill(144, 103, 3, 2, "#776078");
  }

  function drawTelescope() {
    fill(273, 47, 21, 6, "#594267");
    fill(270, 49, 23, 8, "#b184b6");
    fill(269, 51, 22, 4, "#e0b0d7");
    fill(275, 54, 4, 21, "#9a77a7");
    fill(278, 70, 2, 19, "#c09ab6");
    fill(266, 87, 25, 3, "#584369");
    fill(267, 89, 3, 8, "#4c3a58");
    fill(287, 89, 3, 8, "#4c3a58");
    fill(277, 89, 3, 8, "#4c3a58");
    fill(275, 60, 2, 4, "#d5a4ce");
  }

  function drawDecor() {
    drawMirror();
    drawRug();
    drawChest();
    drawPiano();
    drawFootball();
    drawTelescope();
  }

  function drawFallbackPlayer() {
    const x = Math.round(player.x);
    const y = Math.round(player.y);
    fill(x - 5, y + 7, 10, 2, "#34243e");
    fill(x - 4, y - 10, 8, 6, "#33243e");
    fill(x - 5, y - 8, 10, 5, "#d7a17f");
    fill(x - 5, y - 9, 10, 2, "#35253f");
    fill(x - 4, y - 4, 8, 2, "#a875a4");
    fill(x - 6, y - 2, 12, 8, "#725087");
    fill(x - 8, y - 1, 2, 7, "#d7a17f");
    fill(x + 6, y - 1, 2, 7, "#d7a17f");
    fill(x - 5, y + 6, 4, 5, "#45405c");
    fill(x + 1, y + 6, 4, 5, "#45405c");
    fill(x - 6, y + 10, 5, 2, "#292237");
    fill(x + 1, y + 10, 5, 2, "#292237");
    fill(x - 3, y - 6, 1, 1, "#35243d");
    fill(x + 2, y - 6, 1, 1, "#35243d");
  }

  function drawPlayer() {
    if (hasSprite && sprite.complete && sprite.naturalWidth) {
      context.imageSmoothingEnabled = false;
      context.drawImage(sprite, Math.round(player.x - 8), Math.round(player.y - 10), 16, 22);
      return;
    }
    drawFallbackPlayer();
  }

  function drawRoom() {
    context.clearRect(0, 0, width, height);
    drawFloor();
    drawWindow();
    drawDecor();
    drawPlayer();
  }

  function collidesAt(x, y) {
    const left = x - player.radiusX;
    const right = x + player.radiusX;
    const top = y - player.radiusY;
    const bottom = y + player.radiusY;

    if (left < 18 || right > 302 || top < 32 || bottom > 202) return true;
    return obstacles.some((obstacle) => left < obstacle.x + obstacle.width
      && right > obstacle.x
      && top < obstacle.y + obstacle.height
      && bottom > obstacle.y);
  }

  function movePlayer(delta) {
    let horizontal = Number(heldDirections.has("right")) - Number(heldDirections.has("left"));
    let vertical = Number(heldDirections.has("down")) - Number(heldDirections.has("up"));
    if (!horizontal && !vertical) return false;

    if (horizontal && vertical) {
      horizontal *= Math.SQRT1_2;
      vertical *= Math.SQRT1_2;
    }

    const stepX = horizontal * player.speed * delta;
    const stepY = vertical * player.speed * delta;
    let moved = false;

    if (!collidesAt(player.x + stepX, player.y)) {
      player.x += stepX;
      moved ||= stepX !== 0;
    }
    if (!collidesAt(player.x, player.y + stepY)) {
      player.y += stepY;
      moved ||= stepY !== 0;
    }

    return moved;
  }

  function frame(timestamp) {
    frameId = 0;
    const delta = previousTime ? Math.min((timestamp - previousTime) / 1000, 0.05) : 0;
    previousTime = timestamp;

    if (movePlayer(delta)) drawRoom();
    if (heldDirections.size) frameId = window.requestAnimationFrame(frame);
    else previousTime = 0;
  }

  function startMoving() {
    if (!frameId && heldDirections.size) frameId = window.requestAnimationFrame(frame);
  }

  function stopAllMovement() {
    heldDirections.clear();
    previousTime = 0;
  }

  document.addEventListener("keydown", (event) => {
    const direction = directionKeys.get(event.key);
    if (!direction || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target instanceof HTMLElement && event.target.closest("button, a, input, textarea, select")) return;
    event.preventDefault();
    heldDirections.add(direction);
    startMoving();
  });

  document.addEventListener("keyup", (event) => {
    const direction = directionKeys.get(event.key);
    if (!direction) return;
    heldDirections.delete(direction);
  });

  window.addEventListener("blur", stopAllMovement);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAllMovement();
  });

  document.querySelectorAll(".game-direction").forEach((button) => {
    const direction = button.dataset.direction;
    let pulseTimer = 0;

    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      heldDirections.add(direction);
      startMoving();
    });

    const releaseDirection = () => heldDirections.delete(direction);
    button.addEventListener("pointerup", releaseDirection);
    button.addEventListener("pointercancel", releaseDirection);
    button.addEventListener("lostpointercapture", releaseDirection);

    button.addEventListener("click", () => {
      window.clearTimeout(pulseTimer);
      heldDirections.add(direction);
      startMoving();
      pulseTimer = window.setTimeout(releaseDirection, 120);
    });
  });

  drawRoom();
})();