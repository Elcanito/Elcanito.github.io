(() => {
  const dialog = document.querySelector("#project-dialog");
  if (!dialog) return;

  const cards = [...document.querySelectorAll(".project-card")];
  const closeButton = dialog.querySelector(".project-dialog-close");
  const title = dialog.querySelector("#project-dialog-title");
  const tag = dialog.querySelector("#project-dialog-tag");
  const description = dialog.querySelector("#project-dialog-description");
  const image = dialog.querySelector("#project-dialog-image");
  const video = dialog.querySelector(".project-dialog-video");
  const iframe = video.querySelector("iframe");

  function clearVideo() {
    iframe.src = "";
    video.hidden = true;
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      title.textContent = card.dataset.title;
      tag.textContent = card.dataset.tag;
      description.textContent = card.dataset.description;
      image.alt = `${card.dataset.title} image placeholder`;

      if (card.dataset.videoId) {
        video.hidden = false;
        iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(card.dataset.videoId)}?rel=0`;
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