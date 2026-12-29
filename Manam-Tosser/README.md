# Manam Tosser

Manam Tosser is a browser-based spinning-wheel game for casual player selection and small competitions. It includes three modes: a single winner selection, ranked elimination, and a two-player best-of-three match.

**Play:** [Manam Tosser on GitHub Pages](https://md-manam-khan.github.io/AI-Assisted-Projects/Manam-Tosser/)

## Features

- **Regular:** one spin selects a winner from the entered players.
- **Ranked Elimination:** each spin eliminates one player until one winner remains, then displays the full ranking.
- **Best of 3:** a two-player match that ends as soon as one player wins two rounds.
- Canvas-rendered wheel with animated deceleration.
- Player-name validation, including empty names and case-insensitive duplicates.
- Responsive layout for desktop and mobile screens.
- Progressive Web App (PWA) manifest and service worker for installation and offline use after the first successful load.
- Uses the Web Crypto API for random selection when available, with `Math.random()` as a fallback.

## How to Play

1. Open the [live game](https://md-manam-khan.github.io/AI-Assisted-Projects/Manam-Tosser/).
2. Choose **Regular**, **Ranked Elimination**, or **Best of 3**.
3. For Regular or Ranked mode, enter a player count between 2 and 24 and choose **Generate Players**. For Best of 3, enter the two player names.
4. Fill in every name and press **SPIN**.
5. Wait for the wheel to stop and show the result.

The controls are disabled while a match is running to prevent overlapping games. You can start another match after the current one finishes.

## How the Wheel Works

The game divides the canvas wheel into equal slices. Before each spin, it selects a player index using the browser's Web Crypto API when supported. The animation then rotates the wheel so that the selected slice stops beneath the fixed pointer. The displayed result is calculated from the final wheel angle, keeping the visible result and selected player in sync.

This is intended for casual games and friendly competitions. It is not an audited lottery system, and the application does not provide independently verifiable fairness proofs.

## Technology

- **HTML5** for the page structure and canvas element
- **CSS3** for layout and responsive styling
- **Vanilla JavaScript** for game state, validation, animation, and selection
- **Canvas 2D API** for rendering the wheel
- **Web Crypto API** where supported for random selection
- **Web App Manifest** and **Service Worker** for PWA support

There is no build process or external JavaScript dependency.

## Project Structure

```text
Manam-Tosser/
├── icons/
│   ├── icon-192.png
│   └── icon-512.png
├── index.html          Page structure and PWA registration
├── icon.png            Original square app icon
├── manifest.json       PWA metadata and correctly sized icons
├── script.js           Validation, game modes, selection, and wheel animation
├── style.css           Responsive interface and visual styling
└── sw.js               Versioned offline cache
```

## Run Locally

A local HTTP server is recommended so the service worker can register. From this directory, run:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

You can also open `index.html` directly for a basic browser preview, but service workers and PWA installation require HTTPS or localhost.

## Install as a PWA

1. Open the live game in a supported browser.
2. Use the browser's **Install app** or **Add to Home Screen** option when available.
3. Launch the installed app. Core app files are cached after the first successful load for offline use.

PWA installation prompts vary by browser and device.

## Limitations

- Player names are limited to 24 characters.
- Regular and Ranked modes support 2–24 players. Very large player lists can still make wheel labels crowded.
- Best of 3 is intentionally limited to exactly two players.
- The game is for casual selection, not regulated gambling, lotteries, or high-stakes decisions.

## License

This project is covered by the repository's [MIT License](../LICENSE).
