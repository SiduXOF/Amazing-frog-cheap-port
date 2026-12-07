# Amazing Frog? — Swindon Sandbox (Prompt 1)

Static browser-game prototype packaged from the supplied AI Studio transcript.

## Run locally
Open `index.html` from a static web server. ES modules and import maps may not work when opened as `file://`.
For example, use the VS Code Live Server extension.

## Deploy to GitHub Pages
1. Create a GitHub repository.
2. Upload the contents of this folder, preserving the directory structure.
3. In **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`.
4. Open the published Pages URL. Use landscape orientation on mobile.

## Included files
- `index.html`
- `css/style.css`
- `js/` game modules: `main.js`, `config.js`, `save.js`, `quality.js`, `audio.js`, `input.js`, `physics.js`, `frog.js`, `camera.js`, `fphone.js`, `ui.js`
- `js/world/`: `worldManager.js`, `hideout.js`, `swindon.js`

## Important
This ZIP packages the code present in the supplied transcript; it has not been run on a device or verified in a browser. Treat it as a first build: test it on GitHub Pages and send back any browser-console errors for debugging. Three.js and Rapier are loaded from pinned jsDelivr CDN URLs, so the game needs an internet connection.
