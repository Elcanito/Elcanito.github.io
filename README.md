# Elcanito.github.io

Personal portfolio website for Eljan Hasanli's SITE 1101 (Principles of Information Systems) individual project. The site is a static, purple space-themed portfolio built with HTML, CSS, and vanilla JavaScript. It has no framework, dependencies, or build step.

## Pages

- `index.html` - Home hero, animated black hole, and scroll-driven navigation.
- `about.html` - Biography, pixel-art room game, and full text sections.
- `projects.html` - Project cards with accessible detail dialogs.
- `contact.html` - Social links and a return-home link.

## Technology

- HTML, CSS, and vanilla JavaScript.
- Canvas for the black hole and original room-game art.
- Responsive layouts, keyboard and touch controls, and `prefers-reduced-motion` support.
- Google Fonts: DM Sans and Space Grotesk.

## Run Locally

Open `index.html` directly in a browser, or serve the project root for a local HTTP preview:

```powershell
py -m http.server 8000
```

Then visit `http://localhost:8000`. There is no build or package-install step.

## GitHub Pages

The repository is published from the `main` branch at the repository root using GitHub Pages. The deployed site is [https://elcanito.github.io](https://elcanito.github.io). Push changes to `main` after committing to publish them.

## Folder Structure

```text
.
|-- .github/copilot-instructions.md
|-- assets/
|   |-- audio/
|   `-- img/
|-- css/
|   |-- base.css
|   |-- components.css
|   `-- <page>.css
|-- js/
|   |-- about-space.js
|   |-- blackhole.js
|   |-- game.js
|   |-- meteors.js
|   |-- projects.js
|   `-- site.js
|-- about.html
|-- contact.html
|-- index.html
|-- projects.html
`-- README.md
```

## Credits

The room, black-hole visuals, and project preview illustration are original work made for this site. The player character is provided by the owner at `assets/img/player.png`. Fonts are served by Google Fonts; the GitHub icon links to the project repository. No third-party game artwork is used.

## Still To Do

- Replace `assets/img/project-placeholder.svg` with project photos or screenshots (project cards with a video show its YouTube thumbnail).

No email address is included on the site.
