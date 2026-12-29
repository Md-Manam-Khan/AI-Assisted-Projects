# AI-Assisted Projects

A collection of browser-based games built through a mix of personal planning, experimentation, implementation, and AI-assisted development.

Each project is kept in its own directory with its source code and project-specific documentation.

## Projects

### Orbit Hopper

A one-tap arcade game: orbit an anchor, release, latch onto the next anchor, and avoid hazards.

- **Play:** [Orbit Hopper](https://md-manam-khan.github.io/AI-Assisted-Projects/Orbit-Hopper/)
- **Source:** [Open the project folder](./Orbit-Hopper/)
- **Documentation:** [Orbit Hopper README](./Orbit-Hopper/README.md)

### Manam Tosser

A spinning-wheel game with regular selection, ranked elimination, and best-of-three modes.

- **Play:** [Manam Tosser](https://md-manam-khan.github.io/AI-Assisted-Projects/Manam-Tosser/)
- **Source:** [Open the project folder](./Manam-Tosser/)
- **Documentation:** [Manam Tosser README](./Manam-Tosser/README.md)

## Repository Structure

```text
AI-Assisted-Projects/
├── Manam-Tosser/
│   ├── icons/
│   ├── index.html
│   ├── manifest.json
│   ├── script.js
│   ├── style.css
│   └── sw.js
├── Orbit-Hopper/
│   ├── assets/
│   ├── css/
│   ├── icons/
│   ├── js/
│   ├── tools/
│   ├── index.html
│   ├── manifest.webmanifest
│   └── sw.js
├── .gitignore
├── LICENSE
└── README.md
```

## Run Locally

Both projects are static web applications and require no build step.

1. Clone this repository:

   ```bash
   git clone https://github.com/Md-Manam-Khan/AI-Assisted-Projects.git
   cd AI-Assisted-Projects
   ```

2. Start a local HTTP server in the project you want to run. For example, with Python:

   ```bash
   cd Manam-Tosser
   python -m http.server 8000
   ```

3. Open `http://localhost:8000` in your browser.

To run Orbit Hopper instead, return to the repository root and start the server from its directory:

```bash
cd ..
cd Orbit-Hopper
python -m http.server 8000
```

A local HTTP server is recommended because Progressive Web App service workers require a secure context (HTTPS or localhost). See each project's README for its controls and details.

## Technologies

The projects use:

- HTML5
- CSS3
- Vanilla JavaScript
- Canvas 2D and browser APIs
- Web App Manifests and Service Workers

## 🎮 Play the Games

| Game | Play Online |
|---|---|
| Orbit Hopper | [▶ Play Now](https://md-manam-khan.github.io/AI-Assisted-Projects/Orbit-Hopper/) |
| Manam Tosser | [▶ Play Now](https://md-manam-khan.github.io/AI-Assisted-Projects/Manam-Tosser/) |

[🌐 Visit the Game Launcher](https://md-manam-khan.github.io/AI-Assisted-Projects/)

## AI-Assisted Development

AI tools have been used as development assistants for planning, implementation, debugging, documentation, and code review. The project-specific READMEs provide additional context about the development process and attribution.

The goal is to use these tools responsibly while reviewing, testing, and understanding the resulting applications.

## License

This repository is licensed under the [MIT License](./LICENSE).

---

Created by [Md. Manam Khan](https://github.com/Md-Manam-Khan).
