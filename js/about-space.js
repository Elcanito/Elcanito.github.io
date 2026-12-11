(() => {
  const spaceArt = document.querySelector(".about-space-art");
  if (!spaceArt) return;

  const skipGameLink = document.querySelector(".skip-game-link");
  const aboutSections = document.querySelector("#about-sections");
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frameId = 0;

  if (skipGameLink && aboutSections) {
    skipGameLink.addEventListener("click", (event) => {
      event.preventDefault();
      aboutSections.scrollIntoView({
        behavior: motionPreference.matches ? "auto" : "smooth",
        block: "start",
      });
      history.replaceState(null, "", "#about-sections");
    });
  }

  function updateSpaceArt() {
    frameId = 0;

    if (motionPreference.matches) {
      spaceArt.style.setProperty("--space-rotation", "-24deg");
      spaceArt.style.setProperty("--space-scale", "1");
      spaceArt.style.setProperty("--space-glow", "18px");
      return;
    }

    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight)) : 0;
    spaceArt.style.setProperty("--space-rotation", `${-24 + progress * 150}deg`);
    spaceArt.style.setProperty("--space-scale", `${1 + progress * 0.14}`);
    spaceArt.style.setProperty("--space-glow", `${18 + progress * 24}px`);
  }

  function scheduleUpdate() {
    if (frameId) return;
    frameId = window.requestAnimationFrame(updateSpaceArt);
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  motionPreference.addEventListener("change", scheduleUpdate);
  updateSpaceArt();
})();