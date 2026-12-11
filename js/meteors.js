(() => {
  const sequence = document.querySelector("#home-sequence");
  const scene = document.querySelector(".home-shell");
  const blackhole = document.querySelector(".blackhole-stage");
  const intro = document.querySelector(".home-intro");
  const header = document.querySelector(".site-header");
  const footer = document.querySelector(".site-footer");
  const navigation = document.querySelector(".meteor-navigation");
  const meteors = [...document.querySelectorAll(".meteor")];

  if (!sequence || !scene || !blackhole || !intro || !header || !footer || !navigation || !meteors.length) return;

  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const meteorOrigins = meteors.map((meteor) => ({
    x: Number.parseFloat(getComputedStyle(meteor).getPropertyValue("--fly-x")) || 0,
    y: Number.parseFloat(getComputedStyle(meteor).getPropertyValue("--fly-y")) || 0,
  }));
  let frameId = 0;
  let centerOffset = 0;
  let meteorAccess = false;

  document.body.classList.add("scroll-sequence-ready");

  function clamp(value, min = 0, max = 1) {
    return Math.min(max, Math.max(min, value));
  }

  function ease(value) {
    const progress = clamp(value);
    return progress * progress * (3 - 2 * progress);
  }

  function updateCenterOffset() {
    centerOffset = scene.getBoundingClientRect().left + blackhole.offsetLeft - window.innerWidth / 2;
  }

  function setMeteorAccess(isVisible) {
    if (meteorAccess === isVisible) return;
    meteorAccess = isVisible;
    navigation.inert = !isVisible;
    navigation.setAttribute("aria-hidden", String(!isVisible));
    meteors.forEach((meteor) => meteor.setAttribute("tabindex", isVisible ? "0" : "-1"));
    navigation.classList.toggle("is-active", isVisible);
  }

  function renderSequence() {
    frameId = 0;

    if (motionPreference.matches) {
      intro.style.removeProperty("--scroll-card-opacity");
      intro.style.removeProperty("--scroll-card-y");
      intro.style.pointerEvents = "";
      header.style.removeProperty("--scroll-nav-opacity");
      blackhole.style.removeProperty("--scroll-x");
      blackhole.style.removeProperty("--scene-scale");
      blackhole.style.removeProperty("--scene-blur");
      footer.style.removeProperty("--scroll-footer-opacity");
      footer.classList.add("is-released");
      setMeteorAccess(true);
      meteors.forEach((meteor) => {
        meteor.style.opacity = "1";
        meteor.style.setProperty("--fly-x", "0px");
        meteor.style.setProperty("--fly-y", "0px");
        meteor.style.setProperty("--fly-scale", "1");
      });
      return;
    }

    const scrollDistance = Math.max(sequence.offsetHeight - scene.offsetHeight, 1);
    const progress = clamp(window.scrollY / scrollDistance);
    const cardFade = ease(progress / 0.24);
    const centerProgress = ease((progress - 0.08) / 0.58);
    const growthProgress = ease((progress - 0.12) / 0.68);
    const meteorProgress = ease((progress - 0.62) / 0.32);
    const footerFade = ease(progress / 0.12);

    intro.style.setProperty("--scroll-card-opacity", String(1 - cardFade));
    intro.style.setProperty("--scroll-card-y", `${-28 * cardFade}px`);
    intro.style.pointerEvents = cardFade > 0.98 ? "none" : "auto";
    header.style.setProperty("--scroll-nav-opacity", String(1 - progress * 0.64));
    blackhole.style.setProperty("--scroll-x", `${-centerOffset * centerProgress}px`);
    blackhole.style.setProperty("--scene-scale", String(1 + growthProgress * 0.72));
    blackhole.style.setProperty("--scene-blur", `${1 - growthProgress}px`);
    footer.style.setProperty("--scroll-footer-opacity", String(1 - footerFade));
    footer.classList.toggle("is-released", progress >= 1);

    const meteorVisible = meteorProgress >= 0.35;
    setMeteorAccess(meteorVisible);
    meteors.forEach((meteor, index) => {
      const origin = meteorOrigins[index];
      meteor.style.opacity = String(meteorProgress);
      meteor.style.setProperty("--fly-x", `${origin.x * (1 - meteorProgress)}px`);
      meteor.style.setProperty("--fly-y", `${origin.y * (1 - meteorProgress)}px`);
      meteor.style.setProperty("--fly-scale", String(0.76 + meteorProgress * 0.24));
    });
  }

  function scheduleUpdate() {
    if (frameId) return;
    frameId = window.requestAnimationFrame(renderSequence);
  }

  function refreshLayout() {
    updateCenterOffset();
    scheduleUpdate();
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", refreshLayout, { passive: true });
  motionPreference.addEventListener("change", refreshLayout);

  updateCenterOffset();
  renderSequence();
})();