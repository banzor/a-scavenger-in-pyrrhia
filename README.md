# A Scavenger in Pyrrhia

A Scavenger in Pyrrhia is a small browser game about surviving the forest, rescuing lost scavengers, avoiding dragons, and slowly building a village.

 Made by Ivy at 10 years old on Take Your Kid to Work Day! 

## What It Includes

- Top-down exploration
- Day and night survival pressure
- Dragon warning and hiding system
- Lost scavenger rescue encounters
- Fearful scavengers who need food before they trust you
- Findable weapons in the world
- Grid-based village building
- Local save data in the browser

## Tech Stack

- HTML
- CSS
- JavaScript
- Phaser 3

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Start the local server:

```bash
npm run dev
```

3. Open:

```text
http://127.0.0.1:5173/
```

## Project Structure

- `index.html` - app entry
- `src/main.js` - main game logic and scenes
- `src/style.css` - page styling
- `src/assets/` - sprite assets
- `GAME_PLAN.md` - game design notes
- `TECH_PLAN.md` - technical direction and implementation notes

## Publishing

This project is static, so it is easy to publish on:

- GitHub Pages
- Netlify
- Vercel

For GitHub Pages, push the repo to GitHub and deploy the repository as a static site. The game uses `index.html` at the project root and loads Phaser from a CDN, so it does not need `node_modules` in the published site.

This repo includes a GitHub Actions workflow for Pages deployment. After pushing to `main`, the game should publish at:

`https://banzor.github.io/a-scavenger-in-pyrrhia/`

If GitHub Pages is not active yet, go to the repository settings and set the Pages source to **GitHub Actions**.

## License

MIT. See [LICENSE](./LICENSE).
