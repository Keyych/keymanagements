# The Stallbaumers

A personal site for Mr. and Mrs. Stallbaumer at `stallbaumers.keymanagements.org`. Deploy this directory as the document root (Cloudflare Pages project `stallbaumers`). Pushes to `main` auto-deploy.

- Styling follows the main menu of mikinkey.com/game: same palette, type, paper page, cover, cards and menu buttons.
- Two sides, the way damienshade.keymanagements.org does it: **Mrs. Stallbaumer** (daylight parchment, `/#mrs`) and **Mr. Stallbaumer** (lantern light, `/#mr`). The choice is remembered in `localStorage` (`sb-side`).
- Pages: `/` (menu), `/story/`, `/mrs/`, `/mr/`. All wording inside square brackets is placeholder text waiting for the real words.
- Images in `img/` were generated with ChatGPT from stills of the supplied storybook video.
- Fonts (Special Elite, IM Fell English) are served from `fonts/`; licences are alongside.
- When `styles.css`, `fonts.css` or `main.js` change, bump their `?v=` number in all four HTML files.

Preview: `python3 -m http.server 4388 --bind 127.0.0.1 --directory stallbaumers`
