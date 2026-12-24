# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Family bingo (75 balls, 5×5 cards) as a static site on GitHub Pages, synced in real time through Firebase Realtime Database. UI text, code identifiers, comments and commit messages are all in Brazilian Portuguese; keep it that way.

## Running

There is no build, package manager, linter or test suite: plain HTML/CSS/JS, with libraries loaded from CDNs (Firebase compat 10.12.2, qrcodejs).

```
python -m http.server
```

Then open `http://localhost:8000`.

- `js/firebase-config.js` points at the live Firebase project, so local testing writes to the real database. Use a throwaway game code (`sorteio.html?j=TESTE1`, `cartela.html?j=TESTE1`), never the one the family is playing with.
- To exercise offline mode, temporarily set `window.FIREBASE_CONFIG = null`.
- Each browser profile gets one card per game (localStorage), so simulating several players needs separate profiles or private windows.
- The site is served from `main` at the repo root, so pushing to `main` deploys. It lives under a subpath (`/bingoFamiliaLima/`): keep all URLs relative.
- `database.rules.json` is not deployed automatically; changes must be pasted into the Firebase console by hand.

## Architecture

Pages: `index.html` (organizer picks the game code), `sorteio.html` (big-screen draw), `cartelas.html` (full-screen QR code), `cartela.html` (player's phone). Each has its own inline CSS and script. Shared code is `css/style.css` plus two globals loaded as classic scripts: `Bingo` (`js/bingo.js`, rules and card generation) and `Sync` (`js/sync.js`, Firebase wrapper). `sync.js` must load after the Firebase SDK and `firebase-config.js`.

**Cards are never stored.** `Bingo.gerarCartela(codigo, idCartela)` derives a card deterministically from game code + card ID, so the phone and the big screen compute the same card independently. Any change to the hash, RNG or shuffle silently changes every existing card. The result is indexed `[column][row]`, and `0` is the free center.

**The big screen is the only authority.** `sorteio.html` draws balls and writes `sorteadas`; after every ball (and whenever players or prizes change) `verificarTodos()` checks every registered player's card and writes new prizes. Phones only write their own `jogadores/{id}` entry and read the rest. Nothing is checked while `sorteio.html` is closed.

Data under `jogos/{CODIGO}/` (shape documented in `js/sync.js`):

- `premios` keys come from `Bingo.chavePremio`, which makes awarding idempotent; the in-memory `enviados` set covers the gap before the server echoes back. Code that deletes prizes must also clear `enviados`, or they can't be won again.
- A prize's `ordem` is the number of balls drawn when it was won. "Desfazer" uses it to cancel prizes (`ordem > sorteadas.length`).
- Announcements on both screens come from diffing `premios` snapshots; the first snapshot is skipped so a reload doesn't replay old winners.
- "Nova rodada" clears `sorteadas` and `premios` but keeps `jogadores`. "Zerar jogadores" clears `jogadores`; an open phone detects its removal and must tap to rejoin rather than re-registering by itself.

**Two modes, switched by `Sync.ativo`.** Online, the server state is official: drawing is blocked until `carregado`, and prizes come from drawn balls, not from what the player tapped. Player marks are cosmetic, stay in localStorage, and are only allowed on drawn numbers. A photo-faced elf (`renderElfo()` in `cartela.html`) nags the player while the latest ball is on their card and unmarked. Offline, there are no players or announcements, and the card's prizes come from the player's own marks. Changes to either page need to work in both.

**Rules.** Rows, columns and the full card win, with no limit on winners; diagonals do not. `Bingo.conferir` still reports diagonals (the manual check dialog shows them), but `Bingo.premios` is what decides prizes. The game ends when all 75 balls are out.

**Globe (`sorteio.html`).** The globe is a canvas with a small physics simulation, while the dancers on top are DOM elements sized in `em`: transparent animated WebPs (`img/danca-*.webp`, keyed from green-screen videos). The elf hanging from the crank is an inline SVG with a photo face, moved by `desenhar()` to follow the handle. `dimensionar()` positions both, so geometry changes must go through it.
