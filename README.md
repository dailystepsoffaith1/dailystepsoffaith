# Daily Steps of Faith

Daily Steps of Faith is a static website for Brooke Stubbs, featuring her story, devotional book, and contact information. The repository also contains a daily five-letter word game in `play/`. The source is hosted on GitHub and the site is deployed with Cloudflare Pages.

## Project contents

- `index.html` — the main author and devotional landing page, with its styles included in the file.
- `images/` — the portrait, book-cover image, and site favicon.
- `play/index.html` and `play/game.js` — the word game page and its browser-side game logic.
- `play/words.json` — the word list used by the game.

The site has no server-side code, package manager, or build step. The game saves guesses in the visitor's browser using local storage and chooses its daily word based on the UTC date. A page reload restores that browser's saved guesses rather than starting a new game; progress is not shared across browsers or devices. Changing the device clock to another UTC date selects that date's puzzle. See [`play/README.md`](play/README.md) for reset instructions and details. Google Fonts are loaded from Google when available; the site otherwise uses its CSS fallback fonts.

## Run locally

Serve the repository directory over HTTP so the game's `fetch("words.json")` request can load its data. From the repository root, run:

```sh
python3 -m http.server 8000
```

Then open:

- Main site: <http://localhost:8000/>
- Word game: <http://localhost:8000/play/>

Stop the server with `Ctrl+C`. Opening the HTML files directly with a `file://` URL is not a supported way to run the game.

## Deploy with Cloudflare Pages

The site is a static project with no build step or deployment workflow in the repository. Cloudflare Pages can deploy it directly from GitHub:

1. In the Cloudflare dashboard, open **Workers & Pages** and create or select the Pages project connected to this GitHub repository.
2. Set the production branch to `main`. Configure it as a static site with no build command and the repository root as the output directory.
3. Push or merge commits to `main`. Cloudflare Pages should create a production deployment; pushes to other branches can create preview deployments if enabled.
4. Check **Workers & Pages → your project → Deployments** for the deployment status, commit, and logs.

The root `index.html` is the site's entry point, and the game is available at `/play/` on the deployed site. A local commit or branch change alone does not deploy; the commit must be pushed to GitHub.

### Custom domain

If the domain was purchased through Cloudflare, confirm it appears in your Cloudflare account and its DNS zone is active. In the Pages project, open **Custom domains** and follow **Set up a custom domain** to connect it. Buying a domain does not by itself attach it to the Pages project.

## Content and maintenance

- The book purchase links in `index.html` currently point to `https://example.com`; replace them with the actual purchase URL before launch.
- Update the contact details and author or book copy in `index.html` when those details change.
- Every entry in `play/words.json` must be a five-letter word: the game rejects the whole list if any entry has a different length or is not alphabetic.
- Keep image references and paths relative to their HTML files so they work both locally and on the deployed domain.

## Contributing

There are no automated build or test scripts in this repository. For a change, serve the site locally and check the affected page in a browser. Changes to content, project structure, run instructions, or deployment should also be reflected in this README. AI coding agents should follow the repository guidance in [`AGENTS.md`](AGENTS.md).
