# The Stallbaumers

A personal site for Mr. and Mrs. Stallbaumer at `stallbaumers.keymanagements.org`. Deploy this directory as the document root (Cloudflare Pages project `stallbaumers`). Pushes to `main` auto-deploy.

- Styling follows the main menu of mikinkey.com/game: same palette, type, paper page, cover, cards and menu buttons.
- Two sides, the way damienshade.keymanagements.org does it: **Mrs. Stallbaumer** (daylight parchment, `/#mrs`) and **Mr. Stallbaumer** (lantern light, `/#mr`). The choice is remembered in `localStorage` (`sb-side`).
- The home page shows her menu or his menu depending on the side. Her entries live under `/mrs/<entry>/`, his under `/mr/<entry>/`; those pages always open in their own side's theme. All wording inside square brackets is placeholder text waiting for the real words.
- Images in `img/` were generated with ChatGPT from stills of the supplied storybook video.
- Fonts (Special Elite, IM Fell English) are served from `fonts/`; licences are alongside.
- When `styles.css`, `fonts.css` or `main.js` change, bump their `?v=` number in every HTML file. The same applies to `ui-states.css` and `ui-states.js`.
- Interface states live in `ui-states.js` / `ui-states.css`. `/states/` is a noindex preview of all seven. `/offline/` is the navigation fallback. `sw.js` is network-first and only serves `/offline/` when a navigation fails.

Preview: `python3 -m http.server 4388 --bind 127.0.0.1 --directory stallbaumers`
