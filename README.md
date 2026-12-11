# EljanHasanli.github.io

Personal portfolio website for Eljan Hasanli's SITE 1101 (Principles of Information Systems) individual project. The site is a static, purple space-themed portfolio built with HTML, CSS, and vanilla JavaScript. It has no framework, dependencies, or build step.

## Pages

- `index.html` - Home hero, animated black hole, and scroll-driven navigation.
- `about.html` - Placeholder biography, pixel-art room game, and full text sections.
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

## Owner Fill-Ins

Replace every bracketed or sample value below before considering the portfolio finished:

- Home and About introductions: `[WRITE: short intro about me]`; footer year: `[YEAR]`.
- Instagram URL: `https://www.instagram.com/your-username/`; YouTube URL: `https://www.youtube.com/@your-channel`.
- About text: `[WRITE: a full section about who I am.]`; `[WRITE: studies, skills, and robotics championships. Add only accurate teams, dates, and achievements.]`; `[WRITE: my football career and experiences with piano and singing.]`; `[WRITE: what drives me, including aerospace, physics, black holes, The Theory of Everything, and future goals.]`.
- Room close-ups: `[WRITE: short text for who I am.]`; `[WRITE: short text for background and abilities.]`; `[WRITE: short text for the piano.]`; `[WRITE: short text for the football.]`; `[WRITE: short text for what drives me.]`.
- Projects introduction: `[WRITE: brief introduction to my projects]`.
- Project 1 summary/details: `[WRITE: short description for Project 1.]` and `[WRITE: longer description for Project 1.]`.
- Hour of Code summary/details: `[WRITE: short description for my Hour of Code project.]` and `[WRITE: longer description for my Hour of Code project.]`.
- Robotics summary/details: `[WRITE: short description for my robotics project.]` and `[WRITE: longer description for my robotics project.]`.
- Nokia video summary/details: `[WRITE: short description for my persuasive Nokia video.]` and `[WRITE: longer description for my persuasive Nokia video.]`; replace `[YOUTUBE_ID]` with the video ID.
- Contact sentence: `[WRITE: short contact sentence]`.
- Replace `assets/img/project-placeholder.svg` with suitable project images when ready.

No email address is included on the site.
