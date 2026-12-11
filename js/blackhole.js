(() => {
  const canvas = document.querySelector("#blackhole-canvas");
  const stage = document.querySelector(".blackhole-stage");
  const hero = document.querySelector(".home-shell");
  const context = canvas?.getContext("2d", { alpha: true });

  if (!canvas || !stage || !hero || !context) return;

  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const frameInterval = 1000 / 30;
  let width = 0;
  let height = 0;
  let rotation = 0;
  let previousFrame = 0;
  let requestId = 0;
  let inView = true;
  let pointerX = 0;
  let pointerY = 0;
  let tiltX = 0;
  let tiltY = 0;

  function resizeCanvas() {
    const bounds = stage.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    drawScene();
  }

  function drawScene() {
    if (!width || !height) return;

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width * 0.34, height * 0.42, 250);

    context.clearRect(0, 0, width, height);

    const halo = context.createRadialGradient(centerX, centerY, radius * 0.4, centerX, centerY, radius * 1.55);
    halo.addColorStop(0, "rgba(121, 61, 222, 0.14)");
    halo.addColorStop(0.42, "rgba(157, 79, 245, 0.09)");
    halo.addColorStop(1, "rgba(122, 76, 207, 0)");
    context.fillStyle = halo;
    context.fillRect(0, 0, width, height);

    context.save();
    context.translate(centerX, centerY);
    context.rotate(rotation);
    context.scale(1, 0.34);

    const disk = context.createRadialGradient(0, 0, radius * 0.38, 0, 0, radius * 1.22);
    disk.addColorStop(0, "rgba(20, 10, 34, 0)");
    disk.addColorStop(0.42, "rgba(96, 42, 180, 0.2)");
    disk.addColorStop(0.55, "rgba(202, 111, 255, 0.95)");
    disk.addColorStop(0.61, "rgba(255, 173, 231, 0.9)");
    disk.addColorStop(0.67, "rgba(119, 191, 255, 0.86)");
    disk.addColorStop(0.74, "rgba(135, 79, 226, 0.64)");
    disk.addColorStop(0.88, "rgba(93, 46, 159, 0.08)");
    disk.addColorStop(1, "rgba(93, 46, 159, 0)");

    context.shadowColor = "rgba(192, 111, 255, 0.9)";
    context.shadowBlur = radius * 0.22;
    context.fillStyle = disk;
    context.beginPath();
    context.arc(0, 0, radius * 1.22, 0, Math.PI * 2);
    context.fill();

    context.shadowBlur = 0;
    context.lineWidth = Math.max(1.5, radius * 0.018);
    context.strokeStyle = "rgba(231, 179, 255, 0.82)";
    context.beginPath();
    context.ellipse(0, 0, radius * 0.79, radius * 0.79, 0, Math.PI * 1.08, Math.PI * 1.92);
    context.stroke();
    context.restore();

    const eventHorizon = context.createRadialGradient(centerX, centerY, radius * 0.18, centerX, centerY, radius * 0.52);
    eventHorizon.addColorStop(0, "#05030a");
    eventHorizon.addColorStop(0.72, "#090612");
    eventHorizon.addColorStop(0.9, "rgba(12, 6, 22, 0.98)");
    eventHorizon.addColorStop(1, "rgba(12, 6, 22, 0)");
    context.fillStyle = eventHorizon;
    context.beginPath();
    context.arc(centerX, centerY, radius * 0.53, 0, Math.PI * 2);
    context.fill();
  }

  function animate(timestamp) {
    requestId = 0;
    if (!inView || document.hidden) return;

    if (timestamp - previousFrame >= frameInterval) {
      const elapsed = previousFrame ? Math.min((timestamp - previousFrame) / 1000, 0.05) : 0;
      previousFrame = timestamp;
      if (!motionPreference.matches) rotation += elapsed * 0.2;

      tiltX += (pointerX - tiltX) * 0.08;
      tiltY += (pointerY - tiltY) * 0.08;
      stage.style.setProperty("--tilt-x", `${tiltX}deg`);
      stage.style.setProperty("--tilt-y", `${tiltY}deg`);
      drawScene();
    }

    if (!motionPreference.matches) requestId = window.requestAnimationFrame(animate);
  }

  function startAnimation() {
    if (motionPreference.matches) {
      drawScene();
      return;
    }
    if (inView && !document.hidden && !requestId) {
      requestId = window.requestAnimationFrame(animate);
    }
  }

  hero.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || motionPreference.matches) return;
    const bounds = hero.getBoundingClientRect();
    pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 3;
    pointerY = (0.5 - (event.clientY - bounds.top) / bounds.height) * 3;
  }, { passive: true });

  hero.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
  }, { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && requestId) {
      window.cancelAnimationFrame(requestId);
      requestId = 0;
    } else {
      startAnimation();
    }
  });

  motionPreference.addEventListener("change", () => {
    rotation = 0;
    pointerX = 0;
    pointerY = 0;
    if (motionPreference.matches && requestId) {
      window.cancelAnimationFrame(requestId);
      requestId = 0;
    }
    startAnimation();
  });

  window.addEventListener("resize", resizeCanvas, { passive: true });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) startAnimation();
      else if (requestId) {
        window.cancelAnimationFrame(requestId);
        requestId = 0;
      }
    });
    observer.observe(hero);
  }

  resizeCanvas();
  startAnimation();
})();