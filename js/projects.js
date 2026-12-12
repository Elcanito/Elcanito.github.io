const PROJECT_VIDEOS = {
  project1: "https://youtu.be/fyolwTJOg7M?si=7-XY13XafUcpK7Us",
  hourofcode: "https://youtu.be/rWBHDwbLexE?si=jHuq5VAyayjosrYI",
  robotics: "https://youtu.be/dhIV0F_9yXU?si=Gtqjs_cgyHCjOXgi",
  nokia: "https://youtu.be/s8dvT-t9bIg",
};

(() => {
  const dialog = document.querySelector("#project-dialog");
  if (!dialog) return;

  const cards = [...document.querySelectorAll(".project-card")];
  const closeButton = dialog.querySelector(".project-dialog-close");
  const title = dialog.querySelector("#project-dialog-title");
  const tag = dialog.querySelector("#project-dialog-tag");
  const description = dialog.querySelector("#project-dialog-description");
  const image = dialog.querySelector("#project-dialog-image");
  const media = dialog.querySelector("#project-dialog-media");
  const player = dialog.querySelector("#project-dialog-player");
  const watchLink = dialog.querySelector("#project-watch-link");
  const placeholderImage = "assets/img/project-placeholder.svg";

  function getYouTubeVideoId(link) {
    if (!link || !link.trim()) return null;

    let url;
    try {
      const value = link.trim();
      url = new URL(value.includes("://") ? value : `https://${value}`);
    } catch {
      return null;
    }

    const host = url.hostname.replace(/^(www|m)\./, "");
    const path = url.pathname.split("/").filter(Boolean);
    let videoId = null;

    if (host === "youtu.be") {
      videoId = path[0];
    } else if (host === "youtube.com" || host.endsWith(".youtube.com")) {
      if (path[0] === "watch") videoId = url.searchParams.get("v");
      else if (["embed", "shorts", "live"].includes(path[0])) videoId = path[1];
    }

    return videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId) ? videoId : null;
  }

  function clearVideo() {
    player.src = "";
    player.hidden = true;
    media.classList.remove("is-video");
    watchLink.href = "";
    watchLink.hidden = true;
    image.hidden = false;
  }

  cards.forEach((card) => {
    const originalLink = PROJECT_VIDEOS[card.dataset.project]?.trim() || "";
    const videoId = getYouTubeVideoId(originalLink);
    const cardImage = card.querySelector(".project-image img");

    if (videoId) {
      card.classList.add("has-video");
      cardImage.alt = `${card.dataset.title} video thumbnail`;
      cardImage.addEventListener("error", () => {
        cardImage.src = placeholderImage;
        cardImage.alt = `${card.dataset.title} image placeholder`;
      }, { once: true });
      cardImage.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    }

    card.addEventListener("click", () => {
      title.textContent = card.dataset.title;
      tag.textContent = card.dataset.tag;
      description.textContent = card.dataset.description;
      image.alt = cardImage.alt || `${card.dataset.title} image placeholder`;
      image.src = cardImage.currentSrc || cardImage.src || placeholderImage;

      if (videoId) {
        image.hidden = true;
        media.classList.add("is-video");
        player.hidden = false;
        player.src = `https://www.youtube-nocookie.com/embed/${videoId}`;
        watchLink.href = originalLink;
        watchLink.hidden = false;
      } else {
        clearVideo();
      }

      dialog.showModal();
      closeButton.focus();
    });
  });

  closeButton.addEventListener("click", () => dialog.close());

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dialog.open) {
      event.preventDefault();
      dialog.close();
    }
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", clearVideo);
})();