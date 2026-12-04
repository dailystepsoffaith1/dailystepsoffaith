# Repository guidance

- Keep changes focused and follow the existing static HTML, CSS, and JavaScript patterns.
- When a change affects the site's purpose, pages, content structure, assets, local setup, deployment, or other information documented in `README.md`, update the README in the same change.
- Do not update the README for implementation-only changes that do not alter documented behavior or project usage.
- The word game requires every `play/words.json` entry to be an alphabetic five-letter word. Check this constraint when editing the word list or game validation.
- There is no build step. For browser-facing changes, serve the repository root over HTTP (for example, `python3 -m http.server 8000`) and verify the affected page.
