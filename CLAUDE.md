# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Turistické pexeso is a static, browser-based memory card game with themed card sets. No build step, no dependencies, no package manager — open `index.html` directly in a browser or serve it with any static file server.

## Running the game

```bash
# Any of these work:
npx serve .
python -m http.server 8080
# or just open index.html directly in a browser
```

## Folder structure

```
/
├── index.html
├── game.js
├── style.css
├── CLAUDE.md
└── témata/
    ├── Pohádky/
    │   ├── cover.png        ← card back + theme picker preview
    │   ├── babicka_1.png
    │   ├── babicka_2.png
    │   └── ...              ← 6 unique names, 2 variants each
    └── Zvířata/
        ├── cover.png
        ├── babicka_1.png
        ├── babicka_2.png
        ├── babicka_3.png
        └── ...              ← 6 unique names, 3 variants each
```

## Adding a new theme

1. Create a folder under `témata/` (e.g., `témata/Příroda/`)
2. Add `cover.png` — shown in the theme picker and used as the card back during the game
3. Add exactly 6 unique card names with 1 or more variants each (e.g., `kocka_1.png`, `kocka_2.png`)
4. Register the theme in `game.js` under the `THEMES` array:

```js
{
  name: 'Příroda',
  folder: 'Příroda',
  cover: 'cover.png',
  cards: {
    kocka:  ['kocka_1.png',  'kocka_2.png'],
    // ... 5 more unique names
  }
}
```

The game always picks exactly one random variant per unique name each round, so every game may show different card illustrations.

## Architecture

Three files, no framework:

- **`index.html`** — static shell; all game elements are present in the DOM at load time and toggled with the `hidden` class
- **`style.css`** — all visual logic including animation state driven purely by CSS classes (`.flipped`, `.matched`, `.hidden`)
- **`game.js`** — all game state; DOM is mutated directly, no virtual DOM

### Game flow

```
showThemePicker()
  → player clicks a theme card (cover.png shown as preview)
  → currentTheme set, initGame() called
    → for each of the 6 unique card names: one random variant is selected
    → 6 selected images duplicated to 12, shuffled
    → renderBoard() builds card DOM nodes
      → onCardClick() → flippedCards[] accumulates
        → 2 cards flipped → isLocked = true → checkMatch()
          → match:   .matched class → CSS cardVanish animation → matchedPairs++
          → no match: setTimeout 1500ms → remove .flipped → isLocked = false
        → matchedPairs === 6 → showWin() → createConfetti()
          → "Hrát znovu" → showThemePicker()
```

### CSS class state machine (per card)

| Classes present | Visual state |
|---|---|
| _(none)_ | Face-down (back visible) |
| `.flipped` | Face-up (CSS rotateY 180°) |
| `.flipped .matched` | Vanishing (cardVanish keyframe, scale 0→gone) |

### Z-index layers

| Layer | z-index |
|---|---|
| Feedback popup | 100 |
| Win overlay | 200 |
| Theme picker overlay | 300 |
| Confetti | 210 (above win overlay backdrop, below picker) |

### Key timing constants (game.js)

- `620ms` — delay before `checkMatch()` fires, letting the flip animation complete
- `1500ms` — how long a non-match stays revealed before flipping back
- `1200ms` — how long the match feedback text stays visible
- `1000ms` — delay between last pair matched and win overlay appearing
