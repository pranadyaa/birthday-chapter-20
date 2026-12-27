# A Little World Made for You: Chapter 20 ♡

A dreamy blue vintage scrapbook × kawaii indie-game interactive 20th birthday website.

## How to Personalize

1. **Edit text, name, birthday date & coupons:** Open [`config.js`](config.js) and update `herName`, `birthdayDate`, messages, gallery captions, and gacha rewards.
2. **Add her real photos & music:** Place JPG files and optional MP3 music into [`assets/`](assets/) — see [`assets/README.md`](assets/README.md) for the exact filenames.
3. **Open locally:** Double-click `index.html` (or serve via Live Server / GitHub Pages / Netlify for smooth mobile microphone access on HTTPS).

> **Note:** Microphone blow detection on Chapter Three requires HTTPS (or `localhost`) in modern browsers. A manual `"BLOW OUT THE CANDLES"` button is always available as a seamless fallback.

## Project Structure

- `index.html` — All 7 storybook scenes, HUD, vinyl player, and modals
- `style.css` — Dreamy blue palette, 3D envelope, 2.5D 20-candle cake, console arcade, gacha machine & responsive 16:9 layout
- `config.js` — Single easy-to-edit configuration file
- `audio.js` — Web Audio synthesized SFX + opt-in vinyl music player
- `games.js` — 4 playable mini-games (Sudoku, Memory Match, Collect the Hearts, Picture Puzzle)
- `gacha.js` — Physical-feeling capsule gacha machine with rarity odds & `localStorage` collection book
- `script.js` — Navigation, typewriter letter, gallery lightbox, 20-candle cake, mic detection & easter eggs
- `assets/` — Replaceable portraits, gallery photos, music & optional sounds
