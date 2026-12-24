# Seldon's Game TNG

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-v0.10.0-brightgreen.svg)
![Status](https://img.shields.io/badge/status-active-green.svg)

A psychohistory simulation inspired by Isaac Asimov's Foundation series.

---

## A Note from the Developer

This is a solo project by me, **Eoghann Mill Irving**.

I'm building this game based on what feels right—it's **vibe-coded**. That means development is fluid, experimental, and driven by intuition rather than a rigid roadmap. I'm passionate about Foundation, and my main goal is to create something that captures its spirit.

This is a personal journey to build the psychohistory simulator I've always wanted to see.

---

## What Is This?

Seldon's Game TNG is a modernized and considerably expanded recreation of Mike Singleton's 1985 ZX Spectrum game, "Seldon's Game." It simulates the rise and fall of galactic empires according to deterministic rules inspired by Asimov's psychohistory.

**Current Version:** v0.10.0

---

## Development Philosophy

- **Solo Developer:** All code, design, and documentation are by Eoghann Mill Irving.
- **Vibe-Coded:** I prioritize features and changes that feel right for the project's spirit. The [`ROADMAP.md`](./ROADMAP.md) is the canonical active plan, but it remains flexible.
- **Open but Personal:** The code is open source, but this is a personal project. There's no formal contribution process.

---

## Getting Started

If you want to run the simulation yourself:

1.  **Navigate to the game directory:**
    ```bash
    cd seldon-game
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Run the development server:**
    ```bash
    npm run dev
    ```
4.  **Run the tests:**
    ```bash
    npm test            # everything except the slow suites
    npm run test:all    # everything, including long simulation runs
    ```

---

## Documentation

For those interested in the nitty-gritty, I maintain a few core documents:

- [**`AGENTS.md`**](./AGENTS.md): Defines the rules and standards for AI agents working on this codebase.
- [**`DOCUMENTATION_INDEX.md`**](./DOCUMENTATION_INDEX.md): Navigation for all active and historical docs.
- [**`PRODUCTION_NOTES.md`**](./PRODUCTION_NOTES.md): What's currently working in the simulation.
- [**`ROADMAP.md`**](./ROADMAP.md): Canonical active plan and future direction.
- [**`seldon-game/README.md`**](./seldon-game/README.md): The README for the game itself.
- [**`seldon-game/DEPLOYMENT.md`**](./seldon-game/DEPLOYMENT.md): Notes on how to deploy the game.
- [**`Design Documents Archive/`**](./Design%20Documents%20Archive/): A collection of design documents.
- [**`Implementation History/`**](./Implementation%20History/): A history of the implementation of the game.

---

## License & Credits

- **Original Concept:** Mike Singleton (1985)
- **Inspiration:** Isaac Asimov (Foundation series)
- **This Implementation:** Eoghann Mill Irving

This project is an unofficial, non-commercial fan work. All trademarked names and concepts belong to their respective owners. Licensed under MIT.
